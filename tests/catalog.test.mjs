import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateCatalog, gamesForNeed, renderCatalogMarkdown } from '../docs/catalog-core.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const data = JSON.parse(await read('docs/catalog.json'));
const copy = () => structuredClone(data);

test('the catalog has valid, unique references', () => {
  assert.deepEqual(validateCatalog(data), []);
});

test('duplicate IDs and unknown domains are detected', () => {
  const changed = copy();
  changed.needs.push({ ...changed.needs[0], domain: 'missing' });
  const errors = validateCatalog(changed).join('\n');
  assert.match(errors, /Duplicate need ID/);
  assert.match(errors, /Unknown domain/);
});

test('links require existing needs, valid roles and rationales', () => {
  const changed = copy();
  changed.games[0].links.push({ need: 'missing', role: 'unknown', reason: '' });
  const errors = validateCatalog(changed).join('\n');
  assert.match(errors, /Unknown need/);
  assert.match(errors, /Invalid role/);
  assert.match(errors, /Missing link rationale/);
});

test('a game cannot link to the same need twice', () => {
  const changed = copy();
  changed.games[0].links.push({ ...changed.games[0].links[0] });
  assert.match(validateCatalog(changed).join('\n'), /Duplicate need/);
});

test('queue entries must refer to unique games with valid statuses', () => {
  const changed = copy();
  changed.queue.push({ game: changed.queue[0].game, status: 'unknown', note: 'Test' });
  changed.queue.push({ game: 'missing', status: 'next', note: 'Test' });
  const errors = validateCatalog(changed).join('\n');
  assert.match(errors, /Duplicate queued game/);
  assert.match(errors, /Invalid queue status/);
  assert.match(errors, /Unknown queued game/);
});

test('sources must be HTTPS URLs', () => {
  const changed = copy();
  changed.games[0].source = 'javascript:alert(1)';
  assert.match(validateCatalog(changed).join('\n'), /Source must use HTTPS/);
});

test('need lookup includes every linked game and its rationale', () => {
  const matches = gamesForNeed(data, 'timing');
  assert.ok(matches.some(m => m.game.id === 'osu-mania' && m.role === 'primary'));
  assert.ok(matches.some(m => m.game.id === 'ninja-gaiden-ragebound' && m.role === 'primary'));
  assert.ok(matches.every(m => m.reason.length > 0));
  assert.deepEqual(gamesForNeed(data, 'missing'), []);
});

test('generated Markdown matches the source catalog', async () => {
  assert.equal(await read('docs/catalog.md'), renderCatalogMarkdown(data));
});

test('malformed top-level data returns validation errors', () => {
  assert.ok(validateCatalog(null).length);
  assert.ok(validateCatalog({ version: 1 }).length);
});

test('cover metadata points to a local WebP and an HTTPS credit source', async () => {
  for (const game of data.games) {
    assert.ok(game.cover, 'Missing cover for ' + game.id);
    const image = await readFile(new URL('../docs/' + game.cover.path, import.meta.url));
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.equal(new URL(game.cover.source).protocol, 'https:');
  }
});

test('unsafe cover paths are rejected', () => {
  const changed = copy();
  changed.games[0].cover.path = '../outside.webp';
  assert.match(validateCatalog(changed).join('\\n'), /Invalid cover metadata/);
});

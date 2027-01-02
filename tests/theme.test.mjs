import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../docs/theme.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../docs/style.css', import.meta.url), 'utf8');
const html = await readFile(new URL('../docs/index.html', import.meta.url), 'utf8');

function setup(saved = null, blocked = false) {
  const documentEvents = {}, windowEvents = {}, controlEvents = {};
  const values = new Map(saved === null ? [] : [['eudaimon-theme', saved]]);
  const control = { value: '', addEventListener: (name, fn) => { controlEvents[name] = fn; } };
  const document = {
    documentElement: { dataset: {} },
    getElementById: id => id === 'theme-select' ? control : null,
    addEventListener: (name, fn) => { documentEvents[name] = fn; }
  };
  const window = {
    get localStorage() {
      if (blocked) throw new Error('Storage unavailable');
      return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
    },
    addEventListener: (name, fn) => { windowEvents[name] = fn; }
  };
  runInNewContext(script, { document, window });
  documentEvents.DOMContentLoaded();
  return { document, control, values, windowEvents, controlEvents };
}

test('system is the default and invalid saved values are ignored', () => {
  for (const saved of [null, 'invalid']) {
    const { document, control } = setup(saved);
    assert.equal(document.documentElement.dataset.theme, 'system');
    assert.equal(control.value, 'system');
  }
});

test('saved day and night choices apply before the page loads', () => {
  for (const mode of ['day', 'night']) {
    const { document, control } = setup(mode);
    assert.equal(document.documentElement.dataset.theme, mode);
    assert.equal(control.value, mode);
  }
});

test('changes persist and can return to system', () => {
  const { document, control, values, controlEvents } = setup();
  for (const mode of ['night', 'day', 'system']) {
    control.value = mode;
    controlEvents.change();
    assert.equal(document.documentElement.dataset.theme, mode);
    assert.equal(values.get('eudaimon-theme'), mode);
  }
});

test('storage failure leaves the selector usable', () => {
  const { document, control, controlEvents } = setup(null, true);
  control.value = 'night';
  controlEvents.change();
  assert.equal(document.documentElement.dataset.theme, 'night');
});

test('changes from other tabs are applied', () => {
  const { document, control, windowEvents } = setup();
  windowEvents.storage({ key: 'eudaimon-theme', newValue: 'night' });
  assert.equal(document.documentElement.dataset.theme, 'night');
  assert.equal(control.value, 'night');
  windowEvents.storage({ key: null, newValue: null });
  assert.equal(document.documentElement.dataset.theme, 'system');
});

test('the page and stylesheet support system and explicit themes', () => {
  assert.ok(html.indexOf('./theme.js') < html.indexOf('./style.css'));
  assert.match(html, /value="system"/);
  assert.match(css, /prefers-color-scheme: dark/);
  assert.match(css, /data-theme="night"/);
  assert.match(css, /not\(\[data-theme="day"\]\)/);
});

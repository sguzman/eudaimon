import { readFile, writeFile } from 'node:fs/promises';
import { validateCatalog, renderCatalogMarkdown } from '../docs/catalog-core.mjs';

const root = new URL('../', import.meta.url);
const data = JSON.parse(await readFile(new URL('docs/catalog.json', root), 'utf8'));
const errors = validateCatalog(data);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const target = new URL('docs/catalog.md', root);
const rendered = renderCatalogMarkdown(data);
if (process.argv.includes('--write')) {
  await writeFile(target, rendered);
  console.log('Catalog valid; Markdown written.');
} else if (process.argv.includes('--check')) {
  if (await readFile(target, 'utf8') !== rendered) {
    console.error('Catalog Markdown is stale. Run node tools/catalog.mjs --write.');
    process.exit(1);
  }
  console.log('Catalog valid; Markdown is current.');
} else {
  console.log('Catalog valid. Use --write or --check for the generated reference.');
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('catalog views render and cross-link through the application routes', async () => {
  const data = JSON.parse(await readFile(new URL('../docs/catalog.json', import.meta.url), 'utf8'));
  class Element {
    _html = '';
    set innerHTML(value) { this._html = value; this.children.clear(); }
    get innerHTML() { return this._html; }
    textContent = '';
    value = '';
    listeners = {};
    children = new Map();
    dataset = {};
    querySelector(selector) {
      if (!this.children.has(selector)) this.children.set(selector, new Element());
      return this.children.get(selector);
    }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    setAttribute() {}
    removeAttribute() {}
    replaceChildren() { this.innerHTML = 'Guide content'; }
    focus() {}
  }
  const main = new Element();
  const doc = new Element();
  doc.querySelector = selector => selector === '#content' ? main :
    selector === '#guide-template' ? { content: { cloneNode: () => ({}) } } :
      Element.prototype.querySelector.call(doc, selector);
  doc.querySelectorAll = () => [];
  const events = {};
  const previous = Object.fromEntries(['document', 'window', 'location', 'fetch'].map(k => [k, globalThis[k]]));
  try {
    globalThis.document = doc;
    globalThis.window = { addEventListener: (name, fn) => { events[name] = fn; }, scrollTo() {} };
    globalThis.location = { hash: '#home' };
    globalThis.fetch = async () => ({ ok: true, json: async () => data });
    await import('../docs/app.mjs');
    assert.match(main.innerHTML, /Play with intention/);
    assert.doesNotMatch(main.innerHTML, /#queue/);
    location.hash = '#domains';
    events.hashchange();
    assert.match(main.innerHTML, /Development domains/);
    location.hash = '#domain/physical';
    events.hashchange();
    assert.match(main.innerHTML, /Matching games/);
    assert.match(main.innerHTML, /osu!mania/);
    location.hash = '#needs?domain=physical';
    events.hashchange();
    assert.equal(main.querySelector('#domain').value, 'physical');
    const search = main.querySelector('#search');
    search.value = 'timing';
    search.listeners.input();
    assert.match(main.querySelector('#results').innerHTML, /Timing/);
    location.hash = '#need/timing';
    events.hashchange();
    assert.match(main.innerHTML, /osu!mania/);
    assert.match(main.innerHTML, /NINJA GAIDEN: Ragebound/);
    location.hash = '#game/osu-mania';
    events.hashchange();
    assert.match(main.innerHTML, /Rhythm/);
    assert.match(main.innerHTML, /covers\/osu-mania\.webp/);
    location.hash = '#games';
    events.hashchange();
    main.querySelector('#search').value = 'hades';
    main.querySelector('#search').listeners.input();
    assert.match(main.querySelector('#results').innerHTML, /Hades/);
    assert.doesNotMatch(main.querySelector('#results').innerHTML, /Dead Cells/);
    location.hash = '#queue';
    events.hashchange();
    assert.match(main.innerHTML, /Page not found/);
    location.hash = '#guide';
    events.hashchange();
    assert.equal(main.innerHTML, 'Guide content');
    location.hash = '#game/missing';
    events.hashchange();
    assert.match(main.innerHTML, /Record not found/);
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

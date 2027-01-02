import { validateCatalog, gamesForNeed } from './catalog-core.mjs';

const main = document.querySelector('#content');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const tag = text => '<span class="tag">' + esc(text) + '</span>';
const needLink = need => '<a href="#need/' + esc(need.id) + '">' + esc(need.name) + '</a>';
const gameLink = game => '<a href="#game/' + esc(game.id) + '">' + esc(game.title) + '</a>';
function coverThumb(game, size = 'small') {
  const cover = game.cover;
  const image = cover ? '<img src="./' + esc(cover.path) + '" alt="" loading="lazy" decoding="async">' : '';
  return '<span class="cover-frame cover-' + size + '" aria-hidden="true"><span class="cover-fallback">' +
    esc(game.title.charAt(0)) + '</span>' + image + '</span>';
}
let catalog;
const domainOf = id => catalog.domains.find(d => d.id === id);
const needOf = id => catalog.needs.find(n => n.id === id);
const gameOf = id => catalog.games.find(g => g.id === id);

function home() {
  const mapped = new Set(catalog.games.flatMap(g => g.links.map(l => l.need))).size;
  main.innerHTML = '<section class="hero"><p class="eyebrow">Personal development catalog</p>' +
    '<h1>Play with intention.</h1><p>Explore the needs you want to work on, discover games that offer relevant practice, and choose a manageable next session.</p>' +
    '<a href="#queue">Open the game queue →</a></section>' +
    '<h2>Development domains</h2><p class="muted">' + catalog.needs.length + ' needs · ' +
    catalog.games.length + ' games · ' + mapped + ' needs with a game link</p><div class="grid">' +
    catalog.domains.map(d => '<article class="card"><p class="eyebrow">' +
      catalog.needs.filter(n => n.domain === d.id).length + ' needs</p><h3><a href="#domain/' +
      esc(d.id) + '">' + esc(d.name) + '</a></h3><p>' + esc(d.description) + '</p></article>').join('') +
    '</div><h2>How to use it</h2><p>Pick a need, inspect a game’s reasoning, then try one short session. ' +
    '<a href="#guide">Read the guide</a> for the method and its limits.</p>';
}

function domainsView() {
  main.innerHTML = '<p class="eyebrow">Catalog</p><h1>Development domains</h1>' +
    '<p class="muted">Choose a domain to explore its needs and matching games.</p><div class="grid">' +
    catalog.domains.map(d => '<article class="card"><p class="eyebrow">' +
      catalog.needs.filter(n => n.domain === d.id).length + ' needs</p><h3><a href="#domain/' +
      esc(d.id) + '">' + esc(d.name) + '</a></h3><p>' + esc(d.description) + '</p></article>').join('') + '</div>';
}

function domainView(id) {
  const domain = domainOf(id);
  if (!domain) {
    main.innerHTML = '<h1>Domain not found</h1><p><a href="#domains">All domains</a></p>';
    return;
  }
  const needs = catalog.needs.filter(n => n.domain === id);
  const games = catalog.games.filter(g => g.links.some(l => needs.some(n => n.id === l.need)));
  main.innerHTML = '<p class="eyebrow">Development domain</p><h1>' + esc(domain.name) +
    '</h1><p>' + esc(domain.description) + '</p><h2>Needs</h2><div class="grid">' +
    needs.map(needCard).join('') + '</div><h2>Matching games</h2><div class="grid">' +
    (games.length ? games.map(gameCard).join('') : '<p>No games mapped yet.</p>') +
    '</div><p><a href="#domains">All domains</a></p>';
}

function needCard(need) {
  const matches = gamesForNeed(catalog, need.id);
  return '<article class="card"><p class="eyebrow">' + esc(domainOf(need.domain).name) +
    '</p><h3>' + needLink(need) + '</h3><p>' + esc(need.description) + '</p><p class="meta">' +
    (matches.length ? matches.map(m => gameLink(m.game) + ' ' + tag(m.role)).join(' · ') : 'No games mapped yet') +
    '</p></article>';
}

function gameCard(game) {
  return '<article class="card"><div class="game-row">' + coverThumb(game) +
    '<div class="game-copy"><h3>' + gameLink(game) + '</h3><p class="meta">' +
    game.links.map(l => '<a class="tag" href="#need/' + esc(l.need) + '">' + esc(needOf(l.need).name) + '</a>').join('') +
    '</p><p>' + esc(game.practice) + '</p></div></div></article>';
}

function listView(kind, selected) {
  const isNeeds = kind === 'needs';
  main.innerHTML = '<p class="eyebrow">Catalog</p><h1>' + (isNeeds ? 'Needs' : 'Games') +
    '</h1><p class="muted">' + (isNeeds ? 'Browse the aspects you want to develop.' : 'Browse games and the needs they may support.') +
    '</p><div class="filters"><label>Search<input id="search" type="search" placeholder="Search ' + kind + '"></label>' +
    '<label>Domain<select id="domain"><option value="">All domains</option>' +
    catalog.domains.map(d => '<option value="' + esc(d.id) + '">' + esc(d.name) + '</option>').join('') +
    '</select></label></div><p id="count" class="meta" role="status"></p><div id="results" class="grid"></div>';
  const search = main.querySelector('#search');
  const domain = main.querySelector('#domain');
  if (catalog.domains.some(d => d.id === selected)) domain.value = selected;
  function refresh() {
    const query = search.value.trim().toLowerCase();
    const rows = isNeeds ? catalog.needs.filter(n => {
      const names = gamesForNeed(catalog, n.id).map(m => m.game.title).join(' ');
      return (!domain.value || n.domain === domain.value) &&
        [n.name, n.description, domainOf(n.domain).name, names].join(' ').toLowerCase().includes(query);
    }) : catalog.games.filter(g => {
      const needs = g.links.map(l => needOf(l.need));
      return (!domain.value || needs.some(n => n.domain === domain.value)) &&
        [g.title, g.practice, ...needs.map(n => n.name)].join(' ').toLowerCase().includes(query);
    });
    main.querySelector('#count').textContent = rows.length + ' results';
    main.querySelector('#results').innerHTML = rows.length
      ? rows.map(isNeeds ? needCard : gameCard).join('')
      : '<p>No matches. Try another search or domain.</p>';
  }
  search.addEventListener('input', refresh);
  domain.addEventListener('change', refresh);
  refresh();
}

function detail(kind, id) {
  const record = kind === 'need' ? needOf(id) : gameOf(id);
  if (!record) {
    main.innerHTML = '<h1>Record not found</h1><p><a href="#home">Return to overview</a></p>';
    return;
  }
  if (kind === 'need') {
    const matches = gamesForNeed(catalog, id);
    main.innerHTML = '<p class="eyebrow">' + esc(domainOf(record.domain).name) + '</p><h1>' +
      esc(record.name) + '</h1><p>' + esc(record.description) + '</p><h2>Related games</h2>' +
      (matches.length ? '<ul class="detail-list">' + matches.map(m => '<li class="card"><div class="game-row">' +
      coverThumb(m.game, 'mini') + '<div class="game-copy"><h3>' + gameLink(m.game) + ' ' + tag(m.role) +
      '</h3><p>' + esc(m.reason) + '</p></div></div></li>').join('') + '</ul>'
      : '<p>No games are mapped to this need yet.</p>') + '<p><a href="#needs">All needs</a></p>';
  } else {
    main.innerHTML = '<div class="game-row game-heading">' + coverThumb(record, 'large') +
      '<div class="game-copy"><p class="eyebrow">Game</p><h1>' + esc(record.title) + '</h1>' +
      '<p><a href="' + esc(record.source) + '">Game source ↗</a></p>' +
      (record.cover ? '<p class="meta"><a href="' + esc(record.cover.source) + '">' + esc(record.cover.credit) + '</a></p>' : '') +
      '</div></div><h2>Practice idea</h2><p>' +
      esc(record.practice) + '</p><h2>Related needs</h2><ul class="detail-list">' +
      record.links.map(l => '<li class="card"><h3>' + needLink(needOf(l.need)) + ' ' + tag(l.role) +
      '</h3><p>' + esc(l.reason) + '</p></li>').join('') + '</ul><p><a href="#games">All games</a></p>';
  }
}

function queue() {
  const labels = { playing: 'Playing', next: 'Suggested next', consider: 'Consider later' };
  main.innerHTML = '<p class="eyebrow">Practice</p><h1>Game queue</h1>' +
    '<p class="muted">A flexible order for trying games. The suggested entries are editable in the catalog.</p>' +
    Object.entries(labels).map(([status, label]) => {
      const items = catalog.queue.filter(q => q.status === status);
      return '<h2>' + label + '</h2>' + (items.length ? '<ol class="detail-list">' +
        items.map(q => {
          const game = gameOf(q.game);
          return '<li class="card"><div class="game-row">' + coverThumb(game, 'mini') +
            '<div class="game-copy"><h3>' + gameLink(game) + '</h3><p>' + esc(q.note) + '</p></div></div></li>';
        }).join('') + '</ol>' : '<p class="muted">No entries.</p>');
    }).join('');
}

function route() {
  const hash = location.hash.slice(1) || 'home';
  if (hash === 'content') { main.focus(); return; }
  const [path, query = ''] = hash.split('?');
  const [page, id] = path.split('/');
  const active = page === 'need' ? 'needs' : page === 'game' ? 'games' : page === 'domain' ? 'domains' : page;
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.dataset.nav === active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (page === 'home') home();
  else if (page === 'domains') domainsView();
  else if (page === 'domain') domainView(id);
  else if (page === 'needs' || page === 'games') listView(page, new URLSearchParams(query).get('domain'));
  else if (page === 'need' || page === 'game') detail(page, id);
  else if (page === 'queue') queue();
  else if (page === 'guide') main.replaceChildren(document.querySelector('#guide-template').content.cloneNode(true));
  else main.innerHTML = '<h1>Page not found</h1><p><a href="#home">Return to overview</a></p>';
  window.scrollTo(0, 0);
}

try {
  const response = await fetch('./catalog.json');
  if (!response.ok) throw new Error('Catalog could not be loaded.');
  catalog = await response.json();
  const errors = validateCatalog(catalog);
  if (errors.length) throw new Error('Catalog validation failed.');
  window.addEventListener('hashchange', route);
  document.addEventListener('error', event => {
    if (event.target?.matches?.('.cover-frame img')) event.target.hidden = true;
  }, true);
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });
  route();
} catch (error) {
  main.innerHTML = '<h1>Catalog unavailable</h1><p role="alert">' + esc(error.message) + '</p>';
}

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const roles = new Set(['primary', 'secondary']);
const statuses = new Set(['playing', 'next', 'consider']);

export function validateCatalog(data) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) return ['Catalog must be an object'];
  if (data.version !== 1) errors.push('Unsupported catalog version');
  for (const key of ['domains', 'needs', 'games', 'queue']) {
    if (!Array.isArray(data[key])) errors.push(key + ' must be an array');
  }
  if (errors.some(e => e.endsWith('must be an array'))) return errors;
  const nonempty = value => typeof value === 'string' && value.trim().length > 0;
  const ids = (rows, kind, fields) => {
    const seen = new Set();
    for (const row of rows) {
      if (!row || typeof row !== 'object') {
        errors.push('Invalid ' + kind + ' record');
        continue;
      }
      if (typeof row.id !== 'string' || !slug.test(row.id)) errors.push('Invalid ' + kind + ' ID');
      if (seen.has(row.id)) errors.push('Duplicate ' + kind + ' ID: ' + row.id);
      seen.add(row.id);
      for (const field of fields) if (!nonempty(row[field])) errors.push(kind + ' ' + row.id + ' missing ' + field);
    }
    return seen;
  };
  const domains = ids(data.domains, 'domain', ['name', 'description']);
  const needs = ids(data.needs, 'need', ['name', 'description']);
  const games = ids(data.games, 'game', ['title', 'practice', 'source']);
  for (const need of data.needs) {
    if (need && !domains.has(need.domain)) errors.push('Unknown domain for need ' + need.id);
  }
  for (const game of data.games) {
    if (!game) continue;
    try {
      if (new URL(game.source).protocol !== 'https:') errors.push('Source must use HTTPS: ' + game.id);
    } catch { errors.push('Invalid source URL: ' + game.id); }
    if (game.cover !== undefined) {
      const cover = game.cover;
      if (!cover || typeof cover !== 'object' || cover.path !== 'covers/' + game.id + '.webp' ||
          !nonempty(cover.credit)) errors.push('Invalid cover metadata: ' + game.id);
      try {
        if (new URL(cover?.source).protocol !== 'https:') errors.push('Cover source must use HTTPS: ' + game.id);
      } catch { errors.push('Invalid cover source: ' + game.id); }
    }
    if (!Array.isArray(game.links) || !game.links.length) {
      errors.push('Game needs at least one link: ' + game.id);
      continue;
    }
    const seen = new Set();
    for (const link of game.links) {
      if (!link || typeof link !== 'object') {
        errors.push('Invalid link: ' + game.id);
        continue;
      }
      if (!needs.has(link.need)) errors.push('Unknown need ' + link.need + ' in ' + game.id);
      if (seen.has(link.need)) errors.push('Duplicate need ' + link.need + ' in ' + game.id);
      seen.add(link.need);
      if (!roles.has(link.role)) errors.push('Invalid role in ' + game.id);
      if (!nonempty(link.reason)) errors.push('Missing link rationale in ' + game.id);
    }
  }
  const queued = new Set();
  for (const item of data.queue) {
    if (!item || typeof item !== 'object') {
      errors.push('Invalid queue entry');
      continue;
    }
    if (!games.has(item.game)) errors.push('Unknown queued game: ' + item.game);
    if (queued.has(item.game)) errors.push('Duplicate queued game: ' + item.game);
    queued.add(item.game);
    if (!statuses.has(item.status)) errors.push('Invalid queue status: ' + item.game);
    if (!nonempty(item.note)) errors.push('Missing queue note: ' + item.game);
  }
  return errors;
}

export function gamesForNeed(data, id) {
  return data.games.flatMap(game => game.links
    .filter(link => link.need === id)
    .map(link => ({ game, role: link.role, reason: link.reason })));
}

export function renderCatalogMarkdown(data) {
  const lines = [
    '# Eudaimon catalog', '',
    'Generated from [catalog.json](catalog.json). Edit the JSON and run `node tools/catalog.mjs --write` from the repository root.', '',
    '## Needs', '',
    'Links describe opportunities within a game. They do not establish transfer to everyday life.', ''
  ];
  for (const domain of data.domains) {
    lines.push('### ' + domain.name, '', domain.description, '');
    for (const need of data.needs.filter(n => n.domain === domain.id)) {
      const matches = gamesForNeed(data, need.id);
      const labels = matches.map(({ game, role }) => '[' + game.title + '](#game-' + game.id + ') (' + role + ')');
      lines.push('- **' + need.name + '** (`' + need.id + '`) — ' + need.description + ' Games: ' + (labels.join(', ') || 'none yet') + '.');
    }
    lines.push('');
  }
  lines.push('## Games', '');
  for (const game of data.games) {
    lines.push('<a name="game-' + game.id + '"></a>', '', '### ' + game.title, '',
      'ID `' + game.id + '` · [Game source](' + game.source + ')', '',
      '**Practice idea** — ' + game.practice, '');
    for (const link of game.links) {
      const need = data.needs.find(n => n.id === link.need);
      lines.push('- **' + need.name + '** (' + link.role + ') — ' + link.reason);
    }
    lines.push('');
  }
  lines.push('## Queue', '', 'The order within each status is a suggestion. Change it to suit your interests.', '');
  for (const item of data.queue) {
    const game = data.games.find(g => g.id === item.game);
    lines.push('- **' + item.status + '** · ' + game.title + ' — ' + item.note);
  }
  return lines.join('\n') + '\n';
}

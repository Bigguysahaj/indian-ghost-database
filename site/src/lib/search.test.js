// Issue 40.1: pure text matching for /v2/ search (names, aliases, claim values; case- and diacritic-insensitive).
// Run: node --test site/src/lib/search.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const search = await import('./search.js').catch(() => ({}));
const matchesQuery = (...a) => {
  assert.equal(typeof search.matchesQuery, 'function', 'search.js exports matchesQuery(ghost, query)');
  return search.matchesQuery(...a);
};

const claim = (value, note = null) => ({ value, source_ids: value ? ['src-zzz'] : [], status: value ? 'provisional' : 'unknown', note });
const ghost = {
  id: 'fixture-ghost',
  name: 'Shakchunni',
  aliases: ['Śākchunnī', 'Sankhachunni'],
  native_names: [],
  claims: {
    classification: claim('Ghost of a married woman.', 'Reported tradition, zzznote.'),
    description: claim(null),
    habitat: claim('Trees near ponds and water.'),
    location: claim('Bengal.'),
    behavior: claim('Calls people by name at night.'),
  },
};

test('40.1 · an empty or blank query matches every ghost', () => {
  for (const q of ['', '   ', undefined, null]) assert.equal(matchesQuery(ghost, q), true, JSON.stringify(q));
});

test('40.1 · matches the name, case-insensitively', () => {
  assert.equal(matchesQuery(ghost, 'shakchunni'), true);
  assert.equal(matchesQuery(ghost, 'SHAKCH'), true, 'substring of the name');
});

test('40.1 · matches any alias', () => {
  assert.equal(matchesQuery(ghost, 'sankhachunni'), true);
});

test('40.1 · matches the value of any claim field, not only location/classification', () => {
  assert.equal(matchesQuery(ghost, 'ponds'), true, 'habitat');
  assert.equal(matchesQuery(ghost, 'calls people'), true, 'behavior');
  assert.equal(matchesQuery(ghost, 'bengal'), true, 'location');
});

test('40.1 · ignores diacritics on both the query and the text', () => {
  assert.equal(matchesQuery(ghost, 'sakchunni'), true, 'plain query finds the accented alias Śākchunnī');
  assert.equal(matchesQuery(ghost, 'BENGÁL'), true, 'accented query finds plain text');
  assert.equal(matchesQuery(ghost, 'nīght'), true);
});

test('40.1 · every word must match, but words may come from different fields', () => {
  assert.equal(matchesQuery(ghost, 'bengal water night'), true);
  assert.equal(matchesQuery(ghost, 'night bengal'), true, 'word order does not matter');
  assert.equal(matchesQuery(ghost, 'bengal desert'), false, 'one missing word fails the match');
});

test('40.1 · does not match on claim notes, source ids, statuses or null values', () => {
  assert.equal(matchesQuery(ghost, 'zzznote'), false, 'claim note');
  assert.equal(matchesQuery(ghost, 'src-zzz'), false, 'source id');
  assert.equal(matchesQuery(ghost, 'provisional'), false, 'status');
  assert.equal(matchesQuery(ghost, 'null'), false, 'null value is not stringified');
});

test('40.1 · a ghost with no aliases or claims does not throw', () => {
  assert.equal(matchesQuery({ name: 'Bare', claims: {} }, 'bare'), true);
  assert.equal(matchesQuery({ name: 'Bare', claims: {} }, 'water'), false);
});

test('40.1 · works on the real catalogue', () => {
  const { ghosts } = JSON.parse(readFileSync(new URL('../../../data/ghosts.json', import.meta.url), 'utf8'));
  for (const g of ghosts) assert.equal(matchesQuery(g, g.name.toUpperCase()), true, `${g.id} matches its own name`);
  const ids = (q) => ghosts.filter((g) => matchesQuery(g, q)).map((g) => g.id);
  assert.ok(ids('pisaca').includes('pishachas'), 'plain "pisaca" finds the alias Piśāca');
  assert.ok(ids('sakini').includes('sakini'));
  assert.deepEqual(ids('zzzz-no-such-ghost'), []);
});

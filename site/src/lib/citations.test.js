// Issue 40.18: citationsFor(ghost, fields, sources) numbers the sources behind the claims a panel shows.
// Run: node --test site/src/lib/citations.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as lib from './citations.js';

const citationsFor = (...a) => {
  assert.equal(typeof lib.citationsFor, 'function', 'citations.js exports citationsFor');
  return lib.citationsFor(...a);
};

const SOURCES = [
  { id: 'a', title: 'Source A', url: 'https://a.example/' },
  { id: 'b', title: 'Source B', url: 'https://b.example/' },
  { id: 'c', title: 'Source C' }, // no url
  { id: 'd', url: 'https://d.example/' }, // no title
];
const claim = (value, ...source_ids) => ({ value, source_ids, status: 'provisional' });
const ghost = (claims) => ({ id: 'g', name: 'G', claims });

test('40.18 · numbers distinct sources in order of first citation', () => {
  const g = ghost({ description: claim('d', 'b', 'a'), behavior: claim('x', 'a', 'c'), habitat: claim('h', 'b') });
  const { list, marks } = citationsFor(g, ['description', 'behavior', 'habitat'], SOURCES);
  assert.deepEqual(list.map((s) => [s.n, s.id]), [[1, 'b'], [2, 'a'], [3, 'c']]);
  assert.deepEqual(marks, { description: [1, 2], behavior: [2, 3], habitat: [1] });
});

test('40.18 · follows the order of `fields`, not the order of ghost.claims', () => {
  const g = ghost({ description: claim('d', 'a'), behavior: claim('x', 'b') });
  const { list } = citationsFor(g, ['behavior', 'description'], SOURCES);
  assert.deepEqual(list.map((s) => s.id), ['b', 'a']);
});

test('40.18 · list items carry title and url; missing url is null, missing title falls back to the id', () => {
  const g = ghost({ description: claim('d', 'a', 'c', 'd') });
  const { list } = citationsFor(g, ['description'], SOURCES);
  assert.deepEqual(list, [
    { n: 1, id: 'a', title: 'Source A', url: 'https://a.example/' },
    { n: 2, id: 'c', title: 'Source C', url: null },
    { n: 3, id: 'd', title: 'd', url: 'https://d.example/' },
  ]);
});

test('40.18 · a repeated id inside one claim is marked once', () => {
  const g = ghost({ description: claim('d', 'a', 'a') });
  const { list, marks } = citationsFor(g, ['description'], SOURCES);
  assert.equal(list.length, 1);
  assert.deepEqual(marks.description, [1]);
});

test('40.18 · unknown source ids are skipped, not numbered', () => {
  const g = ghost({ description: claim('d', 'nope', 'b') });
  const { list, marks } = citationsFor(g, ['description'], SOURCES);
  assert.deepEqual(list.map((s) => [s.n, s.id]), [[1, 'b']]);
  assert.deepEqual(marks.description, [1]);
});

test('40.18 · fields that are missing, valueless, unsourced or falsy give no marks and no throw', () => {
  const g = ghost({ description: { value: null, source_ids: ['a'], status: 'unknown' }, habitat: { value: 'h' } });
  const { list, marks } = citationsFor(g, [undefined, 'description', 'habitat', 'nemesis'], SOURCES);
  assert.deepEqual(list, []);
  assert.deepEqual(marks, { description: [], habitat: [], nemesis: [] });
});

test('40.18 · does not mutate its inputs', () => {
  const g = ghost({ description: claim('d', 'a') });
  const before = JSON.stringify([g, SOURCES]);
  citationsFor(g, ['description'], SOURCES);
  assert.equal(JSON.stringify([g, SOURCES]), before);
});

test('40.18 · works on the real catalogue: every cited id in a shown claim resolves', () => {
  const read = (p) => JSON.parse(readFileSync(new URL(`../../public/data/${p}`, import.meta.url), 'utf8'));
  const sources = [...read('references.json').references, ...read('evidence.json').sources];
  const fields = ['description', 'behavior', 'habitat', 'cool_fact'];
  for (const g of read('ghosts.json').ghosts) {
    const { list, marks } = citationsFor(g, fields, sources);
    const cited = new Set(fields.flatMap((f) => (g.claims[f]?.value ? g.claims[f].source_ids ?? [] : [])));
    assert.equal(list.length, cited.size, `${g.id}: one list entry per distinct cited source`);
    assert.deepEqual(list.map((s) => s.n), list.map((_, i) => i + 1), `${g.id}: numbered 1..n`);
    for (const ns of Object.values(marks)) for (const n of ns) assert.ok(n >= 1 && n <= list.length, `${g.id}: mark ${n} in range`);
  }
});

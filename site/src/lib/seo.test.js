// Issue seo: search description + canonical URL for / and /v2/ on https://pretalok.art.
// Run: node --test site/src/lib/seo.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const ENT = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', ecirc: 'ê', agrave: 'à' };
const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1];
function head(html) {
  const h = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const meta = {};
  for (const [tag] of h.matchAll(/<meta\b[^>]*>/gi)) {
    const key = attr(tag, 'property') ?? attr(tag, 'name');
    if (key) meta[key] = decode(attr(tag, 'content') ?? '');
  }
  const canonical = [...h.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => (attr(tag, 'rel') ?? '').toLowerCase().split(/\s+/).includes('canonical'))
    .map((tag) => decode(attr(tag, 'href') ?? ''));
  return { meta, canonical };
}

const names = JSON.parse(read('../../../data/index.json')).ghosts.map((g) => g.name);
const root = head(read('../../index.html'));
const v2 = head(read('../../v2/index.html'));
const OLD = 'An open, community-expandable catalogue of Indian ghosts and folklore, sourced and cited for game developers.';

for (const [path, { meta }] of [['/', root], ['/v2/', v2]]) {
  test(`seo · ${path} has a search description naming real ghosts`, () => {
    const d = meta.description;
    assert.ok(d, `${path} has <meta name="description">`);
    assert.notEqual(d, OLD, 'replaces the old generic copy');
    assert.ok(d.length >= 120 && d.length <= 160, `120–160 chars (got ${d.length})`);
    assert.match(d, /Indian ghosts/i);
    assert.match(d, /folklore/i);
    const named = names.filter((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(d));
    assert.ok(named.length >= 2, `names at least two ghosts from data/index.json (found: ${named.join(', ') || 'none'})`);
    assert.equal(meta['og:description'], d, 'og:description equals the description');
    if ('twitter:description' in meta) assert.equal(meta['twitter:description'], d, 'twitter:description equals the description');
  });
}

test('seo · / and /v2/ share the same description', () => {
  assert.equal(v2.meta.description, root.meta.description);
});

test('seo · /v2/ has exactly one canonical link to https://pretalok.art/v2/', () => {
  assert.deepEqual(v2.canonical, ['https://pretalok.art/v2/']);
});

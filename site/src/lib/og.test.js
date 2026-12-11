// Issue 112: link previews (Open Graph + Twitter card) for / and /v2/ on https://pretalok.art.
// Run: node --test site/src/lib/og.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const ENT = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', ecirc: 'ê', agrave: 'à' };
const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1];
function head(html) {
  const meta = {};
  for (const [tag] of (html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '').matchAll(/<meta\b[^>]*>/gi)) {
    const key = attr(tag, 'property') ?? attr(tag, 'name');
    if (key) meta[key] = decode(attr(tag, 'content') ?? '');
  }
  return { title: decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim(), meta };
}

const root = head(read('../../index.html'));
const pages = [
  ['/', root, 'https://pretalok.art/'],
  ['/v2/', head(read('../../v2/index.html')), 'https://pretalok.art/v2/'],
];

for (const [path, { title, meta }, url] of pages) {
  test(`112 · ${path} has Open Graph and Twitter large-image card tags`, () => {
    assert.equal(meta['og:type'], 'website');
    assert.equal(meta['og:url'], url);
    assert.equal(meta['og:title'], title, 'og:title reuses <title>');
    assert.ok(root.meta.description, '/ keeps its meta description');
    assert.equal(meta['og:description'], root.meta.description, 'og:description reuses the / description');
    assert.equal(meta['og:image'], 'https://pretalok.art/og.png');
    assert.equal(meta['og:image:width'], '1200');
    assert.equal(meta['og:image:height'], '630');
    assert.ok(meta['og:image:alt']?.trim(), 'og:image:alt describes the image');
    assert.equal(meta['twitter:card'], 'summary_large_image');
  });
}

test('112 · site/public/og.png is a 1200x630 PNG', () => {
  const png = readFileSync(new URL('../../public/og.png', import.meta.url));
  assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG', 'PNG signature');
  assert.equal(png.subarray(12, 16).toString('latin1'), 'IHDR');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

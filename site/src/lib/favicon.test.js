// Issue 112: a real SVG favicon on / and /v2/.
// Issue 128 (milestone "Prêt-à-Lok mark v1", step 1): the favicon is the monocle ghost on a paper tile.
// Run: node --test site/src/lib/favicon.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const site = fileURLToPath(new URL('../../', import.meta.url));
const favicon = path.join(site, 'public', 'favicon.svg');
const pages = ['index.html', 'v2/index.html'];

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1];

for (const page of pages) {
  test(`112 · ${page} links one SVG favicon at public/favicon.svg`, () => {
    const html = readFileSync(path.join(site, page), 'utf8');
    const icons = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).filter((t) => attr(t, 'rel') === 'icon');
    assert.equal(icons.length, 1, 'exactly one <link rel="icon">');
    const [icon] = icons;
    assert.equal(attr(icon, 'type'), 'image/svg+xml', 'icon type is image/svg+xml');
    const href = attr(icon, 'href');
    assert.ok(href && href !== 'data:,', 'icon href is not the data:, placeholder');
    // public/ is served from the site root, so resolve relative to the page within site/.
    const served = path.resolve(path.dirname(path.join(site, page)), href);
    assert.equal(path.relative(site, served), 'favicon.svg', `${href} resolves to the site-root favicon.svg`);
    assert.ok(existsSync(favicon), 'site/public/favicon.svg exists');
  });
}

test('128 · public/favicon.svg is the monocle ghost on a rounded paper tile', () => {
  assert.ok(existsSync(favicon), 'site/public/favicon.svg exists');
  const svg = readFileSync(favicon, 'utf8');
  assert.match(svg.trimStart(), /^<svg\b/, 'starts with <svg');
  assert.match(svg, /<svg\b[^>]*\bviewBox\s*=\s*["']0 0 64 64["']/, 'has viewBox="0 0 64 64"');
  assert.ok(statSync(favicon).size < 4096, 'under 4 KB');
  // Paper tile: a #f4f1ea rect, clipped to rounded corners.
  assert.match(svg, /<rect\b[^>]*\bfill\s*=\s*["']#f4f1ea["']/i, 'has a <rect> filled #f4f1ea');
  assert.match(svg, /<clipPath\b[^>]*>(?:(?!<\/clipPath>)[\s\S])*<rect\b[^>]*\brx\s*=/i, '<clipPath> contains a <rect> with rx');
  // Ink body, riso-pink monocle, grain filter, eye mask.
  assert.match(svg, /#262626/i, 'uses ink #262626');
  assert.match(svg, /#FF48B0/i, 'uses riso pink #FF48B0');
  assert.match(svg, /<feTurbulence\b/, 'has an feTurbulence grain filter');
  assert.match(svg, /<mask\b/, 'has a <mask> for the eyes');
  // The tile reads in light and dark tabs, so no dark-mode flip.
  assert.doesNotMatch(svg, /prefers-color-scheme/, 'no prefers-color-scheme flip');
});

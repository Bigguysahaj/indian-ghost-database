// Issue 112: a real SVG favicon (ink side-glance ghost, dark-mode aware) on / and /v2/.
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

test('112 · public/favicon.svg is a small, dark-mode aware SVG', () => {
  assert.ok(existsSync(favicon), 'site/public/favicon.svg exists');
  const svg = readFileSync(favicon, 'utf8');
  assert.match(svg.trimStart(), /^<svg\b/, 'starts with <svg');
  assert.match(svg, /<svg\b[^>]*\bviewBox\s*=/, 'has a viewBox');
  assert.ok(statSync(favicon).size < 2048, 'under 2 KB');
  assert.match(svg, /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/, 'has a prefers-color-scheme: dark media query');
});

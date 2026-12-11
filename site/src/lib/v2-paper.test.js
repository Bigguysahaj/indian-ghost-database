// Issue 117: /v2/ sits on a pearl paper texture instead of flat white.
// Run: node --test site/src/lib/v2-paper.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../v2/index.html', import.meta.url), 'utf8');
const css = (html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
const phone = css.split(/@media \(max-width: 800px\)[^{]*\{/)[1]?.split(/\n\s*@media|$/)[0] ?? '';
// Declarations of the first top-level-looking rule for `sel` in a chunk of CSS.
const rule = (chunk, sel) => chunk.match(new RegExp(`(?:^|[}\\s])${sel.replace('#', '\\#')}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
// Any shorthand/longhand order is fine; these four facts must hold.
const paper = (decls, where) => {
  assert.match(decls, /url\(["']?\/paper\/pearl\.webp["']?\)/, `${where}: pearl tile`);
  assert.match(decls, /#f5f4f1/i, `${where}: fallback colour`);
  assert.match(decls, /768px/, `${where}: 768px tile size`);
  assert.doesNotMatch(decls, /no-repeat|background:\s*#fff\b/, `${where}: tiled, not flat white`);
};

test('117 · body uses the pearl paper tile, 768px, with #f5f4f1 fallback', () => {
  paper(rule(css, 'body'), 'body');
});

test('117 · the phone details sheet uses the same opaque paper', () => {
  assert.ok(phone, 'phone media query found');
  paper(rule(phone, '#panel'), 'phone #panel');
});

test('117 · no separate paper stylesheet or .paper class', () => {
  assert.doesNotMatch(html, /paper\.css/);
  assert.doesNotMatch(html, /\.paper\b|class="[^"]*\bpaper\b/);
});

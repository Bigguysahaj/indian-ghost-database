// Issues 32-33: the ink-bleed ghost name on /v2/ (site/v2/index.html, read as text).
// Run all: node --test site/src/lib/v2-ink.test.js
// Run one issue: node --test --test-name-pattern="^32 " site/src/lib/v2-ink.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../v2/index.html', import.meta.url), 'utf8');
const css = (html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1] ?? '';
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sels: m[1].split(',').map((s) => s.trim()), body: m[2] }));
const decl = (sel) => rules.filter((r) => r.sels.includes(sel)).map((r) => r.body).join(';');
const bleed = html.match(/<filter id="bleed"[\s\S]*?<\/filter>/)?.[0] ?? '';

test('32 · ghost name is Cormorant Garamond ink with a #bleed filter', () => {
  assert.match(css, /@import url\([^)]*family=Manrope[^)]*family=Cormorant\+Garamond:wght@500/, 'one import adds Cormorant Garamond 500');
  const name = decl('#name');
  assert.match(name, /font-family:\s*"Cormorant Garamond"/, '#name uses Cormorant Garamond');
  assert.match(name, /color:\s*#262626/, '#name is #262626');
  assert.match(name, /letter-spacing:\s*0\s*(;|$)/, '#name letter-spacing is 0');
  assert.match(name, /filter:\s*url\(#bleed\)/, '#name uses url(#bleed)');
  assert.doesNotMatch(name, /text-shadow/, 'no fringe or glow on #name');
  assert.doesNotMatch(decl('#teaser'), /text-shadow/, 'no glow on #teaser');
  assert.ok(bleed, '<filter id="bleed"> exists');
  assert.match(bleed, /<feGaussianBlur id="bleed-spread" in="SourceAlpha" stdDeviation="2\.2"/, 'static spread is 2.2');
  assert.match(bleed, /x="-40%" y="-200%" width="180%" height="500%"/, 'filter region big enough for the 28px halo');
  assert.doesNotMatch(bleed, /feMorphology|feDisplacementMap/, 'no dark rim, no displacement bleed');
  assert.doesNotMatch(html, /<filter id="ink"|url\(#ink\)/, 'old #ink filter is gone');
});

test('33 · name intro blurs in through #bleed-blur and grows #bleed-spread', () => {
  const prims = bleed.match(/<fe[A-Z]\w*\b[^>]*>/g) ?? [];
  const last = prims.filter((p) => !/^<feMergeNode\b/.test(p)).at(-1) ?? '';
  assert.match(last, /^<feGaussianBlur\b/, `last primitive is a blur: ${last}`);
  assert.match(last, /id="bleed-blur"/, 'last primitive is #bleed-blur');
  assert.match(last, /in="inked"/, 'it blurs the merged result');
  assert.match(last, /stdDeviation="0"/, 'static blur is 0');
  assert.match(bleed, /<feMerge result="inked">/, 'final merge is named inked');
  const anim = script.match(/\$\('name'\)\.animate\(\[([\s\S]*?)\]\s*,/)?.[1] ?? '';
  const frames = anim.match(/\{[^{}]*\}/g) ?? [];
  assert.equal(frames.length, 2, 'two keyframes');
  // Chrome cannot interpolate a filter list containing url(), so the keyframes must not touch filter.
  for (const f of frames) assert.doesNotMatch(f, /filter/, `keyframe has no filter: ${f}`);
  assert.match(frames[1] ?? '', /letterSpacing:\s*'0em'/, 'letter-spacing ends at 0em, matching the CSS');
  const calmBlock = script.match(/if \(!calm\.matches\) \{([\s\S]*?)\n  \}/)?.[1] ?? '';
  for (const id of ['bleed-blur', 'bleed-spread']) assert.match(calmBlock, new RegExp(`getElementById\\('${id}'\\)`), `#${id} driven inside the calm block`);
  assert.match(calmBlock, /requestAnimationFrame\(/, 'driven per frame');
});

test('the page title is ink-bled through its own copy of #bleed', () => {
  // The title's text is pinned by issue 40 (v2-title.test.js).
  assert.match(html, /<h1 id="title">/);
  assert.match(decl('#title'), /filter:\s*url\(#bleed-title\)/);
  assert.match(script, /copy\.id = 'bleed-title'/);
});

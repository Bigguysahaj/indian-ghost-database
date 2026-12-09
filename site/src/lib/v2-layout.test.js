// Issues 13-29: structural checks on the single-file /v2/ mockup (site/v2/index.html).
// Run all: node --test site/src/lib/v2-layout.test.js
// Run one issue: node --test --test-name-pattern="^14 " site/src/lib/v2-layout.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../v2/index.html', import.meta.url), 'utf8');
const css = (html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1] ?? '';

// Innermost `selector { body }` pairs; rules nested in @media are found too.
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sels: m[1].split(',').map((s) => s.trim()), body: m[2] }));
const decl = (sel) => rules.filter((r) => r.sels.includes(sel)).map((r) => r.body).join(';');
const opacity = (n) => new RegExp(`opacity:\\s*${n}\\s*(;|$)`);

test('13 · edge colour has no bottom glow and no bottom grain', () => {
  const at = [...css.matchAll(/radial-gradient\([^)]*?\bat\s+(-?[\d.]+)%\s+(-?[\d.]+)%/g)].map((m) => [+m[1], +m[2]]);
  assert.ok(at.filter(([x]) => x <= 0 || x >= 100).length >= 4, 'the four side glows are kept');
  assert.deepEqual(at.filter(([x]) => x > 0 && x < 100), [], 'no glow anchored along the bottom edge');
  assert.doesNotMatch(css, /linear-gradient\(\s*(0deg|to top)/, 'no bottom grain mask');
});

test('14 · side glow and grain appear only while that edge is hovered or focused', () => {
  assert.doesNotMatch(html, /<div[^>]*id="bleed"/, 'the always-on #bleed layer is gone');
  for (const p of ['::before', '::after']) {
    assert.match(decl(`.edge${p}`), opacity(0), `.edge${p} hidden by default`);
    assert.match(decl(`.edge${p}`), /transition:[^;]*opacity/, `.edge${p} fades`);
    for (const s of [`.edge:hover${p}`, `.edge:focus-visible${p}`]) assert.match(decl(s), opacity(1), s);
  }
  assert.match(decl('#prev::before'), /radial-gradient\([^)]*\bat 0%/, 'left glow on #prev');
  assert.match(decl('#next::before'), /radial-gradient\([^)]*\bat 100%/, 'right glow on #next');
});

test('15 · all ghosts sit in one continuous, horizontally scrollable row', () => {
  assert.doesNotMatch(script, /PER_PAGE|className:\s*'page'/, 'no per-page sections');
  assert.doesNotMatch(script, /translateX\(/, 'no page-by-page transform');
  assert.doesNotMatch(css, /\.page\b/, 'no .page styles');
  assert.doesNotMatch(css, /grid-template-columns:\s*repeat\(/, 'no fixed 12/4-column pages');
  assert.match(decl('.lineup'), /grid-auto-flow:\s*column/, 'one row that grows with the data');
  assert.match(decl('#stage'), /overflow(-x)?:\s*(auto|scroll)/, '#stage scrolls sideways');
  assert.match(decl('#stage'), /scrollbar-width:\s*none/, 'no visible scrollbar');
  assert.match(script, /scroll(By|To|Left)\b/, 'edges move the scroller');
  assert.doesNotMatch(html, /aria-label="(Previous|Next) 12 ghosts"/);
});

// Issue 16 (hover/hold to scroll) is replaced by issues 21 (edges glide on click) and 22 (arrow keys step like the edges).

test('17 · arrow keys and wheel use the same slow scroll', () => {
  assert.match(script, /import\s*\{[^}]*\bwheelDelta\b[^}]*\}\s*from\s*'\.\.\/src\/lib\/v2-scroll\.js'/);
  assert.match(script, /'wheel'[\s\S]*?passive:\s*false/, 'wheel listener can preventDefault');
  // The keyup/hold assertion was removed: issue 22 replaces arrow-key holding with one glide per press.
  assert.doesNotMatch(script, /\bgo\(page\s*[+-]/, 'arrows no longer jump a page');
});

test('18 · a synthesised tick plays as each ghost passes the centre', () => {
  assert.match(script, /import\s*\{[^}]*\bticksBetween\b[^}]*\}\s*from\s*'\.\.\/src\/lib\/v2-scroll\.js'/);
  assert.match(script, /\bAudioContext\b/, 'Web Audio');
  assert.match(script, /create(Oscillator|Buffer)\(/, 'sound is generated, not loaded');
  assert.doesNotMatch(html, /<audio\b|\.(mp3|wav|ogg|m4a)\b/, 'no audio files');
  assert.match(script, /'scroll'|onscroll/, 'ticks follow the scroll position');
  // The `{ once: true }` assertion was removed: issue 28 keeps retrying the unlock until the context runs.
  assert.match(script, /addEventListener\('(pointerdown|pointerup|keydown|click)',\s*unlockAudio\b/, 'audio starts on a user gesture');
});

test('19 · no speaker button (removed at the owner\'s request)', () => {
  assert.doesNotMatch(html, /id="sound"|\$\('sound'\)/);
});

const block = (re) => script.match(re)?.[1] ?? '';
const fromLib = (name) => new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*'\\.\\.\\/src\\/lib\\/v2-scroll\\.js'`);

test('20 · the row fades softly into the left and right edges of the stage', () => {
  const s = decl('#stage');
  for (const p of ['-webkit-mask-image', 'mask-image']) {
    assert.match(s, new RegExp(`(^|;)\\s*${p}:\\s*linear-gradient\\(\\s*(90deg|to right)\\s*,\\s*transparent\\b[^;]*,\\s*transparent\\s*\\)`),
      `#stage ${p} fades to transparent at both sides`);
  }
  const start = rules.filter((r) => r.sels.some((x) => /#stage$/.test(x) && /:has\(#prev\[hidden\]\)|\.at-start\b/.test(x)));
  assert.ok(start.length, 'a #stage rule for "row is at its start" exists');
  assert.match(start.map((r) => r.body).join(';'), /--fade-l:\s*0(px)?\s*(;|$)/, 'no left fade while nothing is scrolled off to the left');
});

test('21 · edges glide on click, tap or Enter/Space, never on hover', () => {
  for (const name of ['glideAt', 'clickStep']) assert.match(script, fromLib(name), `${name} imported`);
  assert.doesNotMatch(script, /edge\.(onpointerenter|onpointerover|onmouseenter|onmouseover|onpointerdown)\s*=/, 'hover/press on an edge does not scroll');
  assert.doesNotMatch(script, /edge\.addEventListener\('(pointerenter|pointerover|mouseenter|mouseover|pointerdown)'/);
  assert.match(script, /edge\.(onclick\s*=|addEventListener\('click',)[^\n]*\bstepRow\(dir\)/, 'a click on an edge calls stepRow(dir)');
  assert.match(script, /function stepRow\(dir\)[\s\S]{0,400}?\bclickStep\(/, 'stepRow moves by clickStep');
  assert.match(script, /\bglideAt\(/, 'the glide is driven by the eased helper');
  assert.match(script, /requestAnimationFrame/);
  assert.match(script, /calm\.matches/, 'reduced motion still checked');
});

test('22 · arrow keys step like the edges; the hold loop is gone', () => {
  assert.doesNotMatch(script, /\b(nextScroll|edgeSpeed|startGlide|glideTick)\b/, 'velocity hold loop removed');
  assert.doesNotMatch(script, /'keyup'|onkeyup/, 'no hold-to-scroll on keys');
  const keys = block(/addEventListener\('keydown',\s*\(e\)\s*=>\s*\{([\s\S]*?)\n\}\)/);
  assert.match(keys, /ArrowRight/);
  assert.match(keys, /\bstepRow\(dir\)/, 'arrows call the same step as the edges');
  assert.match(keys, /Escape/, 'Escape still closes the panel');
});

test('23 · the wheel glides smoothly instead of jumping', () => {
  for (const name of ['easeOut', 'WHEEL_MS']) assert.match(script, fromLib(name), `${name} imported`);
  const wheel = block(/addEventListener\('wheel',([\s\S]*?)\{\s*passive:\s*false\s*\}/);
  assert.ok(wheel, 'wheel listener found');
  assert.match(wheel, /preventDefault\(\)/);
  assert.doesNotMatch(wheel, /scrollLeft\s*[+-]?=/, 'no instant scrollLeft jump per notch');
  assert.match(wheel, /\bglideTo\(/, 'wheel retargets the glide');
  assert.match(wheel, /wheelDelta\(e\)/);
  assert.match(wheel, /\bWHEEL_MS\b[\s\S]*\beaseOut\b/, 'short ease-out glide');
});

// Issues 24-29: /v2/ on phones. `phone` is the body of the @media block that holds the phone layout (max-width: 800px).
const medias = [...css.matchAll(/@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map((m) => ({ query: m[1].trim(), body: m[2] }));
const phoneMedia = medias.find((m) => /max-width:\s*800px/.test(m.query)) ?? { query: '', body: '' };
const inPhone = (sel) => [...phoneMedia.body.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter((m) => m[1].split(',').map((s) => s.trim()).includes(sel)).map((m) => m[2]).join(';');

test('24 · short touch screens (landscape phones) get the phone layout', () => {
  assert.match(inPhone('.lineup'), /grid-auto-columns:/, 'the phone block still sets the bigger columns');
  const alts = phoneMedia.query.split(',').map((q) => q.trim());
  assert.ok(alts.some((q) => /max-width:\s*800px/.test(q)), 'narrow screens still match');
  assert.ok(alts.some((q) => /max-height:\s*\d+px/.test(q) && /(pointer:\s*coarse|hover:\s*none)/.test(q)),
    'a short screen with a touch pointer also matches (e.g. "(max-height: 500px) and (pointer: coarse)")');
  assert.ok(!alts.some((q) => /max-height/.test(q) && !/(pointer:\s*coarse|hover:\s*none)/.test(q)),
    'a short desktop window with a mouse keeps the desktop layout');
});

test('25 · the phone detail sheet scrolls vertically and stays closable', () => {
  const panel = inPhone('#panel');
  assert.match(panel, /overflow-y:\s*auto/, 'sheet scrolls when its content is taller than the screen');
  assert.match(panel, /justify-content:\s*(safe\s+center|flex-start|start)\b/, 'top of the content is never clipped above the scroll area');
  assert.match(inPhone('#art'), /width:[^;]*\d+s?vh/, 'art is capped by the screen height on phones');
  assert.match(inPhone('#close'), /position:\s*(fixed|sticky)/, 'close button stays on screen while the sheet scrolls');
});

test('26 · the edge arrows are hidden while the phone sheet is open', () => {
  const off = ['.open .edge', 'body.open .edge'].map(inPhone).join(';');
  assert.match(off, /(display:\s*none|visibility:\s*hidden)/, '#prev/#next cannot be seen or tapped over the sheet');
});

test('27 · opening a ghost centres it in the row instead of shifting the row', () => {
  assert.doesNotMatch(html, /\.open \.lineup/);
  assert.match(html, /classList\.add\('open'\);\s*centre\(button\);/);
});

test('28 · audio unlocks on an activating gesture and retries until running', () => {
  assert.doesNotMatch(script, /addEventListener\('pointerdown',\s*unlockAudio/, 'pointerdown does not grant user activation on touch');
  assert.match(script, /addEventListener\('(pointerup|click)',\s*unlockAudio\b/, 'unlock on pointerup or click');
  assert.match(script, /addEventListener\('keydown',\s*unlockAudio\b/, 'keyboard still unlocks');
  assert.doesNotMatch(script, /addEventListener\('\w+',\s*unlockAudio\s*,\s*\{[^}]*once:\s*true/, 'no one-shot listener, so a failed resume is retried');
  assert.match(script, /removeEventListener\('(pointerup|click)',\s*unlockAudio\b/, 'listeners are removed once the context is running');
});

test('29 · touching the stage stops a running glide', () => {
  assert.match(script, /stage\.(onpointerdown\s*=|addEventListener\('pointerdown',)[^\n]*\bstopGlide\b/, 'pointerdown on #stage calls stopGlide');
});

test('one shared branch, built only after a 1s debounce, without quote marks or links', () => {
  assert.equal(html.match(/id="branch"/g).length, 1);
  assert.doesNotMatch(script, /className: 'branch'|createElementNS/, 'no per-ghost branches');
  assert.match(script, /branchTimer = setTimeout\([\s\S]*?\}, 1000\);/);
  assert.match(script, /clearTimeout\(branchTimer\)/);
  assert.match(script, /'description', 'location'\]/, 'falls back to the place');
  assert.match(script, /lastElementChild\.textContent = text/, 'set as text, never as HTML');
  assert.doesNotMatch(script, /[“”]/);
});

test('the row is not greyed at rest (it lagged), only while details are open', () => {
  assert.doesNotMatch(html, /^\s*\.fig[^{}]*\{[^}]*(?<![-:] )filter: saturate/m);
  assert.match(html, /\.open \.fig \{ filter: saturate/);
});

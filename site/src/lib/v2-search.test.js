// Issue 40.3: a search box on /v2/ hides ghosts that don't match.
// Run: node --test site/src/lib/v2-search.test.js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startV2, DESKTOP, IPHONE_13 } from './v2-browser.js';

let v2, page;
before(async () => { v2 = await startV2(); page = await v2.open(DESKTOP); });
after(() => v2?.close());

// A ghost that is hidden or dropping out (`.out`, issue 40.15) does not count as shown.
const names = () => page.evaluate(() => [...document.querySelectorAll('.fig')].filter((f) => f.offsetParent && !f.classList.contains('out')).map((f) => f.ariaLabel));

test('40.3 · typing hides non-matching ghosts and clearing shows all again', async () => {
  const all = await names();
  assert.equal(all.length, 84);
  await page.getByRole('searchbox', { name: /search/i }).fill('pisaca', { timeout: 3000 });
  const some = await names();
  assert.ok(some.some((n) => /pi[sś]h?a/i.test(n)) && some.length < 10, some.join(', '));
  await page.getByRole('searchbox').fill('');
  assert.deepEqual(await names(), all);
});

test('40.3 · arrow keys move the text cursor, not the row', async () => {
  const input = page.getByRole('searchbox');
  await input.fill('ab', { timeout: 3000 });
  await input.press('ArrowLeft');
  assert.equal(await input.evaluate((i) => i.selectionStart), 1);
  await input.fill('');
});

test('40.3 · the box is a faint line, centred beside the title, hinting "type to summon"', async () => {
  const s = await page.evaluate(() => {
    const i = document.getElementById('search'), cs = getComputedStyle(i);
    const r = i.getBoundingClientRect(), t = document.getElementById('title').getBoundingClientRect();
    return { top: cs.borderTopWidth, bottom: cs.borderBottomWidth, bg: cs.backgroundColor, hint: i.placeholder,
      mid: r.y + r.height / 2, tTop: t.top, tBottom: t.bottom + 30, gapL: r.left - t.right, gapR: document.getElementById('masthead').getBoundingClientRect().right - r.right };
  });
  assert.deepEqual([s.top, s.bottom, s.bg], ['0px', '1px', 'rgba(0, 0, 0, 0)']);
  assert.ok(s.mid > s.tTop && s.mid < s.tBottom, `beside the title (${s.mid})`);
  assert.ok(Math.abs(s.gapL - s.gapR) <= 4, `centred in the free space (${s.gapL} vs ${s.gapR})`);
  assert.equal(s.hint, 'type to summon');
});

test('40.3 · a real mouse click reaches the box and typing filters', async () => {
  const b = await page.locator('#search').boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.keyboard.type('night');
  assert.equal(await page.locator('#search').inputValue(), 'night');
  assert.ok((await names()).length < 84);
  await page.locator('#search').fill('');
});

test('40.3 · hovering the line puts the cursor in it, ready to type', async () => {
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.move(5, 700);
  await page.locator('#search').hover();
  await page.keyboard.type('night');
  assert.equal(await page.locator('#search').inputValue(), 'night');
  await page.locator('#search').fill('');
});

test('40.3 · typed text is set like the subtitle', async () => {
  const [a, b] = await page.evaluate(() => ['search', 'subtitle'].map((id) => {
    const c = getComputedStyle(document.getElementById(id));
    return [c.fontFamily, c.fontSize, c.fontWeight, c.letterSpacing, c.textTransform, c.color];
  }));
  assert.deepEqual(a, b);
});

test('40.3 · typing anywhere on the page lands in the box', async () => {
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.move(5, 700);
  await page.keyboard.type('night');
  assert.equal(await page.locator('#search').inputValue(), 'night');
  await page.locator('#search').fill('');
});

// Issue 40.13: focusing the box shows a live count of visible ghosts (implements #92 / 40.4).
const visible = () => page.evaluate(() => [...document.querySelectorAll('.fig')].filter((f) => f.offsetParent && !f.classList.contains('out')).length);
const said = (n) => (n === 0 ? 'No ghosts match' : n === 1 ? '1 ghost' : `${n} ghosts`);

test('40.13 · focusing the box shows a live count that follows the query and hides on blur', async () => {
  const input = page.locator('#search'), count = page.locator('#search-count');
  await input.fill('');
  await input.focus();
  assert.equal(await count.getAttribute('aria-live', { timeout: 3000 }), 'polite');
  assert.ok(await count.isVisible(), 'count shows while the box is focused');
  assert.equal((await count.textContent()).trim(), '84 ghosts');
  await input.fill('pisaca');
  const n = await visible();
  assert.ok(n > 0 && n < 84, `pisaca matches some (${n})`);
  assert.equal((await count.textContent()).trim(), said(n));
  await input.fill('zzzz');
  assert.equal((await count.textContent()).trim(), 'No ghosts match');
  await input.fill('');
  assert.equal((await count.textContent()).trim(), '84 ghosts');
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.move(5, 700);
  assert.equal(await count.isVisible(), false, 'count hides when the box loses focus');
});

// Issue 40.14: the "type to summon" hint is set small and lowercase, not like typed text.
test('40.14 · the placeholder is lowercase, untracked and smaller than typed text', async () => {
  const [typed, hint] = await page.evaluate(() => {
    const i = document.getElementById('search');
    return [getComputedStyle(i), getComputedStyle(i, '::placeholder')].map((c) => ({ size: parseFloat(c.fontSize), transform: c.textTransform, spacing: c.letterSpacing }));
  });
  assert.equal(typed.transform, 'uppercase', 'typed text stays uppercase');
  assert.equal(hint.transform, 'none');
  assert.ok(hint.size < typed.size, `hint ${hint.size}px < typed ${typed.size}px`);
  assert.ok(hint.spacing === 'normal' || parseFloat(hint.spacing) <= 0.5, `no wide tracking (${hint.spacing})`);
});

test('40.14 · on a phone the placeholder is no bigger than the subtitle', async () => {
  const p = await v2.open(IPHONE_13);
  try {
    const [hint, sub] = await p.evaluate(() => [getComputedStyle(document.getElementById('search'), '::placeholder'), getComputedStyle(document.getElementById('subtitle'))].map((c) => parseFloat(c.fontSize)));
    assert.ok(hint <= sub, `phone hint ${hint}px <= subtitle ${sub}px`);
  } finally { await p.context().close(); }
});

// Issues 40.15–40.17: a filtered-out ghost drops through the floor instead of vanishing.
// Each test opens its own page so running transitions never leak between tests.
const fresh = (device = DESKTOP) => v2.open(device);
const outIndexes = (p) => p.evaluate(() => [...document.querySelectorAll('.fig')].flatMap((f, i) => (f.classList.contains('out') ? [i] : [])));
// True once `translate` has moved the portrait down by at least its own height (it sinks ~120%, below its feet).
const sunk = (t, h) => { const y = t.split(' ')[1] ?? ''; return y.endsWith('%') ? parseFloat(y) >= 100 : parseFloat(y) >= h; };

test('40.15 · a filtered-out ghost sinks below its feet and dissolves, staggered left to right', async () => {
  const p = await fresh();
  try {
    await p.locator('#search').fill('pisaca');
    const out = await outIndexes(p);
    assert.ok(out.length > 70, `non-matches are marked .out (${out.length})`);
    assert.equal(await p.locator('.fig.out[hidden]').count(), 0, 'dropping ghosts are not hidden outright');
    const k = out.find((i) => out.includes(i + 1));
    const [d0, d1] = await p.evaluate(([a, b]) => [a, b].map((i) => parseFloat(getComputedStyle(document.querySelectorAll('.fig .portrait')[i]).transitionDelay) * 1000), [k, k + 1]);
    assert.ok(Math.abs(d1 - d0 - 40) <= 10, `neighbours start ~40ms apart (${d0}ms, ${d1}ms)`);
    const first = out[0];
    await p.waitForFunction((i) => getComputedStyle(document.querySelectorAll('.fig .portrait')[i]).opacity === '0', first, { timeout: 4000 });
    const end = await p.evaluate((i) => { const e = document.querySelectorAll('.fig .portrait')[i], c = getComputedStyle(e); return { t: c.translate, f: c.filter, h: e.offsetHeight }; }, first);
    assert.ok(sunk(end.t, end.h), `sank below its feet (translate ${end.t}, height ${end.h})`);
    assert.match(end.f, /blur\(/, 'slightly blurred as it dissolves');
    assert.equal(await p.locator('.fig.centred.out').count(), 0, 'the centre marker skips dropping ghosts');
    await p.locator('#search').fill('');
    assert.deepEqual(await outIndexes(p), [], 'clearing the box brings every ghost back');
    await p.waitForFunction((i) => { const c = getComputedStyle(document.querySelectorAll('.fig .portrait')[i]); return c.opacity === '1' && /^(none|0px( 0px)?)$/.test(c.translate); }, first, { timeout: 4000 });
  } finally { await p.context().close(); }
});

test('40.15 · with reduced motion a non-match is gone at once (guard: passes today, must stay green)', async () => {
  const p = await fresh({ ...DESKTOP, reducedMotion: 'reduce' });
  try {
    await p.locator('#search').fill('pisaca');
    const shown = await p.evaluate(() => [...document.querySelectorAll('.fig')].filter((f) => f.offsetParent && f.getBoundingClientRect().width > 0 && getComputedStyle(f.firstChild).opacity !== '0').length);
    assert.ok(shown > 0 && shown < 10, `only matches take space and show, immediately (${shown})`);
  } finally { await p.context().close(); }
});

test('40.16 · once a ghost has dropped its place closes up and the row re-measures', async () => {
  const p = await fresh();
  try {
    const gap = await p.evaluate(() => { const [a, b] = document.querySelectorAll('.fig'); return b.getBoundingClientRect().left - a.getBoundingClientRect().left; });
    await p.locator('#search').fill('tree');
    const early = await p.evaluate(() => document.querySelector('.fig.out')?.getBoundingClientRect().width ?? 0);
    assert.ok(early > 0, 'a dropping ghost keeps its place while it sinks');
    await p.waitForFunction(() => [...document.querySelectorAll('.fig.out')].every((f) => f.getBoundingClientRect().width === 0), null, { timeout: 3000 });
    const lefts = await p.evaluate(() => [...document.querySelectorAll('.fig:not(.out)')].map((f) => f.getBoundingClientRect().left));
    assert.ok(lefts.length > 1, `several matches (${lefts.length})`);
    lefts.slice(1).forEach((x, i) => assert.ok(Math.abs(x - lefts[i] - gap) <= 2, `matches stand one place apart (${x - lefts[i]} vs ${gap})`));
    await p.evaluate(() => { const s = document.getElementById('stage'); s.scrollLeft = s.scrollWidth; });
    await p.waitForTimeout(150);
    assert.equal(await p.locator('#next').isHidden(), true, 'at the end of the shorter row the next arrow hides');
    await p.locator('#search').fill('');
    await p.waitForFunction(() => [...document.querySelectorAll('.fig')].every((f) => f.getBoundingClientRect().width > 0), null, { timeout: 3000 });
  } finally { await p.context().close(); }
});

test('40.17 · a dropping ghost cannot be focused, clicked or read out', async () => {
  const p = await fresh();
  try {
    await p.locator('#search').fill('pisaca');
    const r = await p.evaluate(() => {
      const f = document.querySelector('.fig.out');
      if (!f) return null;
      f.focus();
      const b = f.getBoundingClientRect();
      return { focused: document.activeElement === f, silent: f.inert || f.closest('[aria-hidden="true"]') !== null, x: b.left + b.width / 2, y: b.top + b.height / 2 };
    });
    assert.ok(r, 'non-matches are marked .out');
    assert.equal(r.focused, false, 'focus() does not land on it');
    assert.equal(r.silent, true, 'inert or aria-hidden, so screen readers skip it');
    await p.mouse.click(r.x, r.y);
    assert.equal(await p.locator('.fig.out[aria-pressed="true"]').count(), 0, 'a click does not open it');
  } finally { await p.context().close(); }
});

// Issues 36-39: /v2/ sizing on portrait phones, checked in headless Chromium (Playwright).
// Run all: node --test site/src/lib/v2-phone.test.js
// Run one issue: node --test --test-name-pattern="^36 " site/src/lib/v2-phone.test.js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startV2, box, IPHONE_13, IPHONE_13_LANDSCAPE, DESKTOP } from './v2-browser.js';

let v2, phone, land, desk;
before(async () => {
  v2 = await startV2();
  [phone, land, desk] = await Promise.all([v2.open(IPHONE_13), v2.open(IPHONE_13_LANDSCAPE), v2.open(DESKTOP)]);
});
after(() => v2?.close());

// Distance between the left edges of the first two figures = one column.
const pitch = async (page) => (await box(page, '.fig', 1))[0] - (await box(page, '.fig', 0))[0];
// Gap from the bottom of the first figure's art to the top of the "Pick a ghost" hint.
const hintGap = async (page) => (await box(page, '#hint'))[1] - (await box(page, '.fig .portrait', 0))[3];

test('36 · portrait phones show slightly smaller figures (~32vw column)', async () => {
  // Supersedes the earlier 36 (~40vw). Owner: "characters can be a tad bit smaller".
  const p = await pitch(phone);
  assert.ok(p >= 390 * 0.3 && p <= 390 * 0.35, `column at 390x844 is ${p}px, want 117-137px (30-35vw, ~32vw)`);
  const l = await pitch(land);
  assert.ok(l >= 94 && l <= 110, `landscape 844x390 column is ${l}px, want it unchanged (~102px)`);
  const g = await hintGap(phone);
  assert.ok(g >= 0 && g <= 48, `hint sits ${g}px below the first figure at 390x844, want 0-48px`);
});

test('37 · on portrait phones the first figure is centred horizontally', async () => {
  // Supersedes the earlier 37 (row starts at the left gutter). Owner: "keep the ghost centered".
  const art = await box(phone, '.fig .portrait', 0);
  const cx = (art[0] + art[2]) / 2;
  assert.ok(Math.abs(cx - 195) <= 12, `first figure's art centre is x=${cx} at 390x844, want 183-207 (screen centre 195)`);
  const hint = await box(phone, '#hint');
  assert.ok(hint[0] >= art[0] && hint[0] < art[2], `hint x=${hint[0]} should sit under the first figure (${art[0]}-${art[2]})`);
  const landArt = await box(land, '.fig .portrait', 0);
  assert.ok(landArt[0] >= 844 * 0.4 && landArt[0] <= 844 * 0.55, `landscape first figure at x=${landArt[0]}, want it unchanged near the centre`);
  const deskArt = await box(desk, '.fig .portrait', 0);
  assert.ok(deskArt[0] >= 1280 * 0.4 && deskArt[0] <= 1280 * 0.5, `desktop first figure at x=${deskArt[0]}, want it unchanged near the centre`);
  const last = await phone.evaluate(() => {
    const s = document.getElementById('stage');
    s.scrollLeft = s.scrollWidth;
    const r = document.querySelector('.fig:last-child .portrait').getBoundingClientRect();
    const out = [r.left, r.right, innerWidth];
    s.scrollLeft = 0;
    return out;
  });
  assert.ok(last[0] >= 0 && last[1] <= last[2] + 1, `last figure (${last[0]}-${last[1]}) can still be scrolled fully into view`);
});

test('38 · on touch screens every figure shows its name as a caption below it', async () => {
  const cap = (page) => page.evaluate(() => [...document.querySelectorAll('.fig')].slice(0, 4).map((f) => {
    const a = getComputedStyle(f, '::after');
    const art = f.querySelector('.portrait');
    return { name: f.getAttribute('aria-label'), opacity: a.opacity, content: a.content, top: parseFloat(a.top), width: parseFloat(a.width),
             artBottom: art.offsetTop + art.offsetHeight, col: f.parentElement.children[1].getBoundingClientRect().left - f.parentElement.children[0].getBoundingClientRect().left };
  }));
  for (const [label, page] of [['390x844', phone], ['844x390', land]]) {
    for (const c of await cap(page)) {
      assert.equal(c.opacity, '1', `${label}: "${c.name}" caption visible without hover`);
      assert.equal(c.content, JSON.stringify(c.name), `${label}: caption is the ghost's name`);
      assert.ok(c.top >= c.artBottom - 2, `${label}: "${c.name}" caption top ${c.top}px should be below the art (bottom ${c.artBottom}px)`);
      assert.ok(c.width <= c.col + 1, `${label}: "${c.name}" caption is ${c.width}px, wider than its ${c.col}px column`);
    }
  }
  const rest = await desk.evaluate(() => getComputedStyle(document.querySelector('.fig'), '::after').opacity);
  assert.equal(rest, '0', 'desktop (hover: hover) still hides names until hover/focus');
});

test('39 · on portrait phones the row is centred vertically', async () => {
  // Supersedes the earlier 39 (row close under the title). Owner: "keep the ghost centered".
  // Desktop rule: stage padding-top 14svh + align-items: center puts the row centre near 57svh.
  const art = await box(phone, '.fig .portrait', 0);
  const cy = (art[1] + art[3]) / 2;
  assert.ok(cy >= 0.45 * 844 && cy <= 0.65 * 844, `first figure's art centre is y=${cy} at 390x844, want 380-549px (0.45-0.65 x 844, ~57svh)`);
  const head = Math.max(...(await phone.evaluate(() =>
    ['title', 'subtitle'].map((id) => document.getElementById(id)?.getBoundingClientRect().bottom ?? 0))));
  assert.ok(art[1] > head + 16, `art top ${art[1]}px overlaps or crowds the title/subtitle (bottom ${head}px), want > ${head + 16}px`);
  const g = await hintGap(phone);
  assert.ok(g >= 0 && g <= 48, `hint sits ${g}px below the first figure at 390x844, want 0-48px`);
  const landTop = (await box(land, '.fig .portrait', 0))[1];
  assert.ok(Math.abs(landTop - 182) <= 10, `landscape row top is ${landTop}px, want it unchanged (~182px)`);
});

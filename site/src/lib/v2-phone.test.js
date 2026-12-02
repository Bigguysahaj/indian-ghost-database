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

test('36 · portrait phones show about 2-2.5 figures per screen width', async () => {
  const p = await pitch(phone);
  assert.ok(p >= 390 * 0.38 && p <= 390 * 0.5, `column at 390x844 is ${p}px, want 148-195px (~40vw)`);
  const l = await pitch(land);
  assert.ok(l >= 94 && l <= 110, `landscape 844x390 column is ${l}px, want it unchanged (~102px)`);
  const g = await hintGap(phone);
  assert.ok(g >= 0 && g <= 48, `hint sits ${g}px below the first figure at 390x844, want 0-48px`);
});

test('37 · on portrait phones the row starts at the left gutter, not the screen centre', async () => {
  const art = await box(phone, '.fig .portrait', 0);
  assert.ok(art[0] >= 0 && art[0] <= 48, `first figure's art starts at x=${art[0]} at 390x844, want 0-48 (the --pad gutter)`);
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

test('39 · on portrait phones the row sits close under the title', async () => {
  const top = async (page) => Math.max(...(await page.evaluate(() =>
    ['title', 'subtitle'].map((id) => document.getElementById(id)?.getBoundingClientRect().bottom ?? 0))));
  const head = await top(phone);
  const art = await box(phone, '.fig .portrait', 0);
  const gap = art[1] - head;
  assert.ok(gap >= 16 && gap <= 0.12 * 844, `gap title->row at 390x844 is ${gap}px, want 16-101px (<= 12svh)`);
  const g = await hintGap(phone);
  assert.ok(g >= 0 && g <= 48, `hint sits ${g}px below the first figure at 390x844, want 0-48px`);
  const landTop = (await box(land, '.fig .portrait', 0))[1];
  assert.ok(Math.abs(landTop - 182) <= 10, `landscape row top is ${landTop}px, want it unchanged (~182px)`);
});

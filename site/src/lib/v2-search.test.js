// Issue 40.3: a search box on /v2/ hides ghosts that don't match.
// Run: node --test site/src/lib/v2-search.test.js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startV2, DESKTOP } from './v2-browser.js';

let v2, page;
before(async () => { v2 = await startV2(); page = await v2.open(DESKTOP); });
after(() => v2?.close());

const names = () => page.evaluate(() => [...document.querySelectorAll('.fig')].filter((f) => f.offsetParent).map((f) => f.ariaLabel));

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
const visible = () => page.evaluate(() => [...document.querySelectorAll('.fig')].filter((f) => f.offsetParent).length);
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

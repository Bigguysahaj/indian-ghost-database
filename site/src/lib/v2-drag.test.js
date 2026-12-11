// Issues 120-121: on /v2/ a mouse drag scrolls the row sideways, and a drag never opens a ghost.
// Run all: NODE_PATH=$HOME/github/job-hunter-agency/career-ops/node_modules node --test site/src/lib/v2-drag.test.js
// Run one issue: NODE_PATH=... node --test --test-name-pattern="^121 " site/src/lib/v2-drag.test.js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startV2, DESKTOP } from './v2-browser.js';

let v2;
before(async () => { v2 = await startV2(); });
after(() => v2?.close());

// Centre of the ghost nearest the middle of the window; asserts the mouse would really hit that ghost there.
async function ghostAtCentre(page) {
  const p = await page.evaluate(() => {
    const mid = innerWidth / 2;
    const figs = [...document.querySelectorAll('.fig')];
    const r = (f) => f.getBoundingClientRect();
    const f = figs.reduce((a, b) => (Math.abs(r(b).left + r(b).width / 2 - mid) < Math.abs(r(a).left + r(a).width / 2 - mid) ? b : a));
    const x = r(f).left + r(f).width / 2, y = r(f).top + r(f).height / 2;
    return { x, y, name: f.ariaLabel, hit: document.elementFromPoint(x, y)?.closest('.fig') === f };
  });
  assert.ok(p.hit, `the pointer lands on ${p.name}`);
  return p;
}
const scrollX = (page) => page.evaluate(() => document.getElementById('stage').scrollLeft);
const opened = (page) => page.evaluate(() => document.body.classList.contains('open'));

test('120 · dragging the row with the mouse scrolls it sideways', async () => {
  const page = await v2.open(DESKTOP);
  const { x, y } = await ghostAtCentre(page);
  const before = await scrollX(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 250, y, { steps: 10 });
  const mid = await scrollX(page);
  assert.ok(mid - before >= 200, `dragging left 250px moves the row along with the pointer (scrollLeft ${before} -> ${mid})`);
  await page.mouse.move(x - 150, y, { steps: 5 });
  assert.ok(mid - (await scrollX(page)) >= 70, 'dragging back right scrolls back');
  await page.mouse.up();
  await page.context().close();
});

test('121 · a drag never opens a ghost, a plain click still does', async () => {
  const page = await v2.open(DESKTOP);
  const { x, y, name } = await ghostAtCentre(page);

  // Out and back to the same ghost: today the browser fires a click and opens it.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 6 });
  await page.mouse.move(x, y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  assert.equal(await opened(page), false, `releasing a drag over ${name} must not open it`);

  // Released after leaving the window.
  const g = await ghostAtCentre(page);
  await page.mouse.move(g.x, g.y);
  await page.mouse.down();
  await page.mouse.move(-20, g.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  assert.equal(await opened(page), false, 'releasing a drag outside the window must not open a ghost');

  // A plain click (no movement) right after still opens the ghost under the pointer.
  const c = await ghostAtCentre(page);
  await page.mouse.click(c.x, c.y);
  await page.waitForTimeout(100);
  assert.equal(await opened(page), true, `a plain click opens ${c.name}`);
  await page.context().close();
});

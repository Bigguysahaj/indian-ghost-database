// Issues 40-42: /v2/ is titled "Prêt-à-Lok" with a plain sans subtitle.
// Run all: node --test site/src/lib/v2-title.test.js
// Run one issue: node --test --test-name-pattern="^41 " site/src/lib/v2-title.test.js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startV2, box, IPHONE_13, IPHONE_13_LANDSCAPE, DESKTOP } from './v2-browser.js';

const html = readFileSync(new URL('../../v2/index.html', import.meta.url), 'utf8');
const css = (html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sels: m[1].split(',').map((s) => s.trim()), body: m[2] }));
const decl = (sel) => rules.filter((r) => r.sels.includes(sel)).map((r) => r.body).join(';');
const ENT = { amp: '&', ecirc: 'ê', agrave: 'à', nbsp: ' ' };
const text = (s) => s.replace(/<[^>]*>/g, '').replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m).trim();

let v2, pages;
before(async () => {
  v2 = await startV2();
  pages = Object.fromEntries(await Promise.all([['desktop', DESKTOP], ['390x844', IPHONE_13], ['844x390', IPHONE_13_LANDSCAPE]]
    .map(async ([k, d]) => [k, await v2.open(d)])));
});
after(() => v2?.close());

test('40 · the /v2/ heading reads "Prêt-à-Lok" in the ink-bled serif', () => {
  const h1 = html.match(/<h1 id="title">([\s\S]*?)<\/h1>/)?.[1] ?? '';
  assert.equal(text(h1), 'Prêt-à-Lok', 'h1#title text');
  assert.doesNotMatch(h1, /<br>/i, 'one line, no forced break');
  assert.match(decl('#title'), /font-family:\s*"Cormorant Garamond"/, 'same serif');
  assert.match(decl('#title'), /filter:\s*url\(#bleed-title\)/, 'same ink-bleed filter');
});

test('41 · a small clean-sans subtitle sits right under the title, without the bleed', async () => {
  const sub = html.match(/<(\w+) id="subtitle"[^>]*>([\s\S]*?)<\/\1>/);
  assert.ok(sub, 'an element with id="subtitle" exists');
  assert.equal(text(sub[2]), 'The Indian Ghost & Folklore Database');
  for (const [k, page] of Object.entries(pages)) {
    const s = await page.evaluate(() => {
      const el = document.getElementById('subtitle');
      const cs = getComputedStyle(el);
      const filters = [];
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) filters.push(getComputedStyle(n).filter);
      return { insideTitle: !!el.closest('#title'), filters, font: cs.fontFamily, transform: cs.textTransform, spacing: parseFloat(cs.letterSpacing) || 0, size: parseFloat(cs.fontSize) };
    });
    assert.equal(s.insideTitle, false, `${k}: subtitle is not inside the filtered h1`);
    assert.ok(s.filters.every((f) => f === 'none'), `${k}: no filter on the subtitle or its ancestors (${s.filters})`);
    assert.match(s.font, /^"?Manrope/, `${k}: Manrope`);
    assert.equal(s.transform, 'uppercase', `${k}: uppercase`);
    assert.ok(s.spacing > 0, `${k}: letter-spaced`);
    assert.ok(s.size <= 14, `${k}: small (${s.size}px)`);
    const t = await box(page, '#title'), u = await box(page, '#subtitle'), art = await box(page, '.fig .portrait', 0);
    assert.ok(Math.abs(u[0] - t[0]) <= 4, `${k}: left-aligned with the title (${u[0]} vs ${t[0]})`);
    assert.ok(u[1] >= t[3] - 4 && u[1] <= t[3] + 24, `${k}: directly under the title (top ${u[1]}, title bottom ${t[3]})`);
    assert.ok(u[3] <= art[1], `${k}: does not overlap the row (subtitle bottom ${u[3]}, row top ${art[1]})`);
  }
});

test('42 · the /v2/ document title starts with "Prêt-à-Lok"', () => {
  const title = text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  assert.ok(title.startsWith('Prêt-à-Lok'), `<title> is "${title}"`);
});

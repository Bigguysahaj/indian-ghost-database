// Issues 40.19-40.22: what the /v2/ detail panel shows for each ghost, checked in headless Chromium (Playwright).
// Run all: node --test site/src/lib/v2-panel.test.js
// Run one issue: node --test --test-name-pattern="^40\.19 " site/src/lib/v2-panel.test.js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startV2, DESKTOP } from './v2-browser.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../../public/data/${p}`, import.meta.url), 'utf8'));
const GHOSTS = read('ghosts.json').ghosts;
const SOURCES = [...read('references.json').references, ...read('evidence.json').sources];
const NO_URL = 'wiki-acheri'; // cited by Aacheri's teaser and facts; the second page serves it without a url

// The fields select() in site/v2/index.html shows today: one teaser field, then up to three fact rows.
const FACT_FIELDS = ['behavior', 'habitat', 'cool_fact', 'protections', 'origin_story', 'appearance'];
function shown(g) {
  const v = (f) => g.claims[f]?.value;
  const teaser = ['classification', 'description', 'habitat', 'appearance'].find(v);
  return { teaser, facts: FACT_FIELDS.filter((f) => f !== teaser && v(f)).slice(0, 3) };
}
// Expected citations, written out independently of the helper under test.
function expected(g, sources) {
  const byId = new Map(sources.map((s) => [s.id, s]));
  const { teaser, facts } = shown(g);
  const list = [], num = new Map();
  const marksFor = (f) => {
    if (!f) return [];
    const ns = [];
    for (const id of g.claims[f].source_ids ?? []) {
      const s = byId.get(id);
      if (!s) continue;
      if (!num.has(id)) { num.set(id, list.length + 1); list.push({ n: list.length + 1, title: s.title || id, url: s.url || null }); }
      if (!ns.includes(num.get(id))) ns.push(num.get(id));
    }
    return ns;
  };
  const teaserMarks = marksFor(teaser);
  return { teaser, teaserMarks, facts: facts.map((f) => ({ field: f, value: g.claims[f].value, marks: marksFor(f) })), list };
}

// Clicks every ghost in turn and records what the panel shows.
const snapshot = (page) => page.evaluate(() => {
  const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const cites = (el) => [...el.querySelectorAll('.cite')].map((c) => ({
    text: c.textContent.trim(), tag: c.tagName, href: c.getAttribute('href'), target: c.getAttribute('target'), rel: c.getAttribute('rel'),
  }));
  const out = [];
  for (const b of document.querySelectorAll('.fig')) {
    b.click();
    const panel = document.getElementById('panel');
    const teaser = document.getElementById('teaser');
    const facts = document.getElementById('facts');
    const src = document.getElementById('sources');
    const order = [...panel.children].map((c) => c.id);
    out.push({
      name: b.getAttribute('aria-label'),
      teaserText: teaser.textContent, teaserCites: cites(teaser), teaserVisible: vis(teaser),
      factsVisible: vis(facts),
      facts: [...facts.querySelectorAll('.fact:not(.empty)')].map((p) => ({ text: p.textContent, cites: cites(p) })),
      empty: [...facts.querySelectorAll('.empty')].map((p) => ({ text: p.textContent.trim(), visible: vis(p), tag: p.tagName })),
      sources: src && {
        visible: vis(src), sourcesIndex: order.indexOf('sources'), factsIndex: order.indexOf('facts'), noteIndex: order.indexOf('note'),
        heading: src.querySelector('h3')?.textContent.trim() ?? null,
        items: [...src.querySelectorAll('ol > li')].map((li) => ({
          text: li.textContent.trim(), links: [...li.querySelectorAll('a')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim(), target: a.getAttribute('target'), rel: a.getAttribute('rel') })),
        })),
      },
    });
    b.click(); // close again so the next click opens rather than switches
  }
  return out;
});

let v2, shots, noUrlShots, noUrlSources;
before(async () => {
  v2 = await startV2();
  const page = await v2.open(DESKTOP);
  shots = await snapshot(page);
  // Same page, but the NO_URL source is served without a url.
  const strip = (s) => (s.id === NO_URL ? (({ url, urls, ...rest }) => rest)(s) : s);
  noUrlSources = SOURCES.map(strip);
  for (const [file, key] of [['references.json', 'references'], ['evidence.json', 'sources']]) {
    await page.route(`**/data/${file}`, async (route) => {
      const body = await (await route.fetch()).json();
      body[key] = body[key].map(strip);
      await route.fulfill({ json: body });
    });
  }
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.fig');
  noUrlShots = await snapshot(page);
});
after(() => v2?.close());

const byName = (list) => new Map(list.map((s) => [s.name, s]));

test('40.19 · the teaser and each fact end with numbered citation marks that link to their source', () => {
  const got = byName(shots);
  assert.equal(got.size, GHOSTS.length, 'every ghost was opened');
  for (const g of GHOSTS) {
    const s = got.get(g.name), e = expected(g, SOURCES);
    const want = (ns) => ns.map((n) => ({ text: String(n), tag: 'A', href: e.list[n - 1].url, target: '_blank', rel: 'noopener' }));
    assert.deepEqual(s.teaserCites, want(e.teaserMarks), `${g.id}: teaser marks`);
    if (e.teaser) assert.ok(s.teaserText.startsWith(g.claims[e.teaser].value), `${g.id}: teaser still starts with the claim text`);
    assert.equal(s.facts.length, e.facts.length, `${g.id}: same number of fact rows as before`);
    e.facts.forEach((f, i) => {
      assert.deepEqual(s.facts[i].cites, want(f.marks), `${g.id}: marks on the ${f.field} fact`);
      assert.ok(s.facts[i].text.includes(f.value), `${g.id}: ${f.field} fact still shows its claim text`);
    });
  }
});

test('40.19 · a cited source with no url gets a plain (unlinked) mark', () => {
  const g = GHOSTS.find((x) => x.id === 'aacheri');
  const s = byName(noUrlShots).get(g.name), e = expected(g, noUrlSources);
  const n = e.list.findIndex((x) => x.url === null) + 1;
  assert.ok(n > 0, `aacheri cites ${NO_URL} in a shown claim (test data assumption)`);
  const all = [...s.teaserCites, ...s.facts.flatMap((f) => f.cites)].filter((c) => c.text === String(n));
  assert.ok(all.length > 0, `mark ${n} is shown`);
  for (const c of all) {
    assert.notEqual(c.tag, 'A', `mark ${n} for a url-less source is not a link`);
    assert.equal(c.href, null, `mark ${n} has no href`);
  }
});

test('40.20 · a "Sources" list after the facts names each cited source once, linked', () => {
  const got = byName(shots);
  for (const g of GHOSTS) {
    const s = got.get(g.name), e = expected(g, SOURCES);
    assert.ok(s.sources, 'the panel has an element with id="sources"');
    assert.ok(s.sources.factsIndex < s.sources.sourcesIndex && s.sources.sourcesIndex < s.sources.noteIndex, '#sources sits between #facts and #note');
    assert.equal(s.sources.visible, e.list.length > 0, `${g.id}: Sources shown only when something is cited`);
    if (!e.list.length) continue;
    assert.equal(s.sources.heading, 'Sources', `${g.id}: heading`);
    assert.equal(s.sources.items.length, e.list.length, `${g.id}: one item per distinct cited source`);
    e.list.forEach((src, i) => {
      const li = s.sources.items[i];
      assert.ok(li.text.includes(src.title), `${g.id}: item ${i + 1} shows "${src.title}"`);
      assert.deepEqual(li.links, [{ href: src.url, text: src.title, target: '_blank', rel: 'noopener' }], `${g.id}: item ${i + 1} links its title`);
    });
  }
});

test('40.20 · a source with no url is still listed, as plain text', () => {
  const g = GHOSTS.find((x) => x.id === 'aacheri');
  const s = byName(noUrlShots).get(g.name), e = expected(g, noUrlSources);
  const i = e.list.findIndex((x) => x.url === null);
  assert.ok(i >= 0, `aacheri cites ${NO_URL} (test data assumption)`);
  assert.ok(s.sources?.items[i], `item ${i + 1} is listed`);
  assert.ok(s.sources.items[i].text.includes(e.list[i].title), 'shows the title');
  assert.deepEqual(s.sources.items[i].links, [], 'no link');
});

test('40.21 · a ghost with no fact rows says "Not researched yet." in #facts', () => {
  const got = byName(shots);
  const bare = GHOSTS.filter((g) => shown(g).facts.length === 0);
  assert.ok(bare.length > 0, 'some ghosts have no fact rows (test data assumption)');
  for (const g of GHOSTS) {
    const s = got.get(g.name);
    if (bare.includes(g)) {
      assert.ok(s.factsVisible, `${g.id}: #facts is visible`);
      assert.deepEqual(s.empty, [{ text: 'Not researched yet.', visible: true, tag: 'P' }], `${g.id}: one empty-state line`);
    } else {
      assert.deepEqual(s.empty, [], `${g.id}: no empty-state line when facts are shown`);
    }
  }
});

// 40.22: what #teaser shows right after clicking the named ghosts in order, without closing in between.
const teaserAfter = (page, names) => page.evaluate((ns) => {
  const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const figs = [...document.querySelectorAll('.fig')];
  return ns.map((n) => {
    figs.find((b) => b.getAttribute('aria-label') === n).click();
    const t = document.getElementById('teaser');
    return { name: n, visible: vis(t), text: t.textContent, cites: t.querySelectorAll('.cite').length };
  });
}, names);
const FALLBACK = 'Name only. No sourced description yet.';

test('40.22 · a ghost with fact rows but no teaser value hides #teaser instead of saying "Name only"', () => {
  const got = byName(shots);
  const factOnly = GHOSTS.filter((g) => !shown(g).teaser && shown(g).facts.length > 0);
  assert.ok(factOnly.length > 0, 'some ghosts have facts but no teaser field (test data assumption)');
  for (const g of GHOSTS) {
    const s = got.get(g.name), { teaser } = shown(g);
    if (factOnly.includes(g)) {
      assert.equal(s.teaserVisible, false, `${g.id}: #teaser is hidden`);
      assert.ok(!s.teaserText.includes('Name only'), `${g.id}: no "Name only" fallback text`);
      assert.deepEqual(s.teaserCites, [], `${g.id}: no citation marks in #teaser`);
    } else if (teaser) {
      assert.equal(s.teaserVisible, true, `${g.id}: #teaser is visible`);
      assert.ok(s.teaserText.startsWith(g.claims[teaser].value), `${g.id}: teaser text unchanged`);
    }
  }
});

test('40.22 · switching from a teaser-less ghost to one with a teaser shows the teaser again', async () => {
  const bare = GHOSTS.find((g) => !shown(g).teaser && shown(g).facts.length > 0);
  const full = GHOSTS.find((g) => shown(g).teaser);
  const page = await v2.open(DESKTOP);
  const [a, b, c] = await teaserAfter(page, [bare.name, full.name, bare.name]);
  assert.equal(a.visible, false, `${bare.id}: #teaser hidden on first open`);
  assert.equal(b.visible, true, `${full.id}: #teaser visible after switching from ${bare.id}`);
  assert.ok(b.text.startsWith(full.claims[shown(full).teaser].value), `${full.id}: shows its teaser text`);
  assert.equal(c.visible, false, `${bare.id}: #teaser hidden again after switching back`);
  await page.context().close();
});

test('40.22 · a ghost with neither a teaser nor fact rows keeps the "Name only" fallback', async () => {
  // No ghost is like this in current data, so strip every shown field from one teaser-less ghost.
  const bare = GHOSTS.find((g) => !shown(g).teaser && shown(g).facts.length > 0);
  const page = await v2.open(DESKTOP);
  await page.route('**/data/ghosts.json', async (route) => {
    const body = await (await route.fetch()).json();
    for (const g of body.ghosts) if (g.id === bare.id) for (const f of FACT_FIELDS) delete g.claims[f];
    await route.fulfill({ json: body });
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.fig');
  const [s] = await teaserAfter(page, [bare.name]);
  assert.equal(s.visible, true, `${bare.id}: #teaser visible`);
  assert.equal(s.text, FALLBACK, `${bare.id}: fallback text`);
  assert.equal(s.cites, 0, `${bare.id}: no citation marks`);
  await page.context().close();
});

// Mark v1 (SEO strand): docs/research/SEARCH-TRENDS.md, the Google Trends research note
// that per-ghost page titles (blueprint step 7) are written from, plus its raw workbook.
// Run: node --test site/src/lib/search-trends.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, openSync, readSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const DOC = path('../../../docs/research/SEARCH-TRENDS.md');
const XLSX = path('../../../research/trends/2026-12-13-google-trends.xlsx');
const ids = new Set(JSON.parse(readFileSync(path('../../../data/index.json'), 'utf8')).ghosts.map((g) => g.id));
const REQUIRED = ['chudail', 'shankhchunni', 'brahmarakshasa', 'vetala', 'pishachas', 'mohini', 'munjya', 'dakini', 'nishidaak'];
const HEADINGS = ['Per-ghost search phrasing', 'Not in the roster yet', 'Head and use-case terms'];

const doc = () => {
  assert.ok(existsSync(DOC), 'docs/research/SEARCH-TRENDS.md exists');
  return readFileSync(DOC, 'utf8');
};
// Body of a "## <name>" (any heading level) section, up to the next heading of the same or higher level.
function section(md, name) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => new RegExp(`^#{1,6}\\s+${name}\\s*$`, 'i').test(l.trim()));
  if (start < 0) return null;
  const level = lines[start].match(/^#+/)[0].length;
  const end = lines.findIndex((l, i) => i > start && /^#+\s/.test(l) && l.match(/^#+/)[0].length <= level);
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
}
// First-column cells of the first Markdown table in the section, minus header and separator rows.
function tableIds(body) {
  const rows = body.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|'));
  return rows.slice(2).map((r) => r.split('|')[1].trim().replace(/`/g, '')).filter(Boolean);
}

test('seo-trends · doc exists', () => {
  doc();
});

for (const h of HEADINGS) {
  test(`seo-trends · doc has a "${h}" section`, () => {
    assert.notEqual(section(doc(), h), null, `heading "${h}" present`);
  });
}

test('seo-trends · per-ghost table ids all exist in data/index.json', () => {
  const body = section(doc(), HEADINGS[0]);
  assert.ok(body, 'per-ghost section present');
  const got = tableIds(body);
  assert.ok(got.length > 0, 'table has at least one row');
  const unknown = got.filter((id) => !ids.has(id));
  assert.deepEqual(unknown, [], `ids not in data/index.json: ${unknown.join(', ')}`);
});

test('seo-trends · per-ghost table covers the nine target ghosts', () => {
  const body = section(doc(), HEADINGS[0]);
  assert.ok(body, 'per-ghost section present');
  const got = new Set(tableIds(body));
  const missing = REQUIRED.filter((id) => !got.has(id));
  assert.deepEqual(missing, [], `missing rows: ${missing.join(', ')}`);
});

test('seo-trends · yakshi and petni named under "Not in the roster yet"', () => {
  const body = section(doc(), HEADINGS[1]);
  assert.ok(body, 'section present');
  for (const name of ['yakshi', 'petni']) {
    assert.match(body, new RegExp(`\\b${name}\\b`, 'i'), `names ${name}`);
    assert.ok(!ids.has(name), `${name} is not (yet) an id in data/index.json`);
  }
});

test('seo-trends · raw Trends workbook is committed as an .xlsx (ZIP) file', () => {
  assert.ok(existsSync(XLSX), 'research/trends/2026-12-13-google-trends.xlsx exists');
  const fd = openSync(XLSX, 'r');
  const buf = Buffer.alloc(2);
  readSync(fd, buf, 0, 2, 0);
  closeSync(fd);
  assert.equal(buf.toString('latin1'), 'PK', 'starts with ZIP signature "PK"');
});

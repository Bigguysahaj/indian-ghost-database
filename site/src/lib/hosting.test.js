// Issue 115: Cloudflare is the only host; no Vercel config or docs remain.
// Issue 116: non-production builds use `npx wrangler preview` (needs "previews": {}).
// Run: node --test site/src/lib/hosting.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const site = (p) => new URL(`../../${p}`, import.meta.url);

test('115 · site/vercel.json and its test are gone', () => {
  assert.equal(existsSync(site('vercel.json')), false, 'site/vercel.json still exists');
  assert.equal(existsSync(site('src/lib/vercel.test.js')), false, 'site/src/lib/vercel.test.js still exists');
});

test('115 · site/README.md documents Cloudflare Workers, not Vercel', () => {
  const readme = readFileSync(site('README.md'), 'utf8');
  assert.doesNotMatch(readme, /vercel/i);
  const line = readme.split('\n').find((l) => /Cloudflare Workers/.test(l));
  assert.ok(line, 'no "Cloudflare Workers" line in site/README.md');
  for (const s of ['`site`', '`npm run build`', '`npx wrangler deploy`']) {
    assert.ok(line.includes(s), `Cloudflare Workers line is missing ${s}`);
  }
});

test('116 · non-production builds use npx wrangler preview', () => {
  const line = readFileSync(site('README.md'), 'utf8').split('\n').find((l) => /Cloudflare Workers/.test(l));
  assert.ok(line, 'no "Cloudflare Workers" line in site/README.md');
  assert.match(line, /non-production branch command `npx wrangler preview`/);
  assert.doesNotMatch(line, /versions upload/);
  assert.match(readFileSync(site('wrangler.jsonc'), 'utf8'), /"previews"\s*:\s*\{\s*\}/, 'site/wrangler.jsonc needs "previews": {}');
});

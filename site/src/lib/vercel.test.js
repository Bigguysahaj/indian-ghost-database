// Issue 30: Vercel config for the site/ project root.
// Run: node --test site/src/lib/vercel.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('30 · site/vercel.json redirects /v2 to /v2/ so relative URLs resolve', () => {
  const cfg = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  assert.equal(cfg.trailingSlash, true);
});

// Issue 119: locked vite is a patched 7.x (advisory covers 7.0.0 - 7.3.6).
// Run: node --test site/src/lib/vite-audit.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lock = JSON.parse(readFileSync(new URL('../../package-lock.json', import.meta.url), 'utf8'));

test('119 · locked vite is 7.x above 7.3.6', () => {
  const v = lock.packages?.['node_modules/vite']?.version ?? '';
  const [major, minor, patch] = v.split('.').map((n) => parseInt(n, 10));
  assert.equal(major, 7, `vite ${v} is not 7.x`);
  assert.ok(minor > 3 || (minor === 3 && patch > 6), `vite ${v} is not above 7.3.6`);
});

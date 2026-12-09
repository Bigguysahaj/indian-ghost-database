// Issue 118: playwright pinned as a site devDependency.
// Run: node --test site/src/lib/playwright-dep.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('118 · playwright 1.64.1 is an exact-pinned devDependency', () => {
  assert.equal(JSON.parse(read('../../package.json')).devDependencies?.playwright, '1.64.1');
  const lock = JSON.parse(read('../../package-lock.json'));
  assert.equal(lock.packages?.['']?.devDependencies?.playwright, '1.64.1');
  assert.equal(lock.packages?.['node_modules/playwright']?.version, '1.64.1');
});

test('118 · README says to install chromium once', () => {
  assert.match(read('../../README.md'), /npx playwright install chromium/);
});

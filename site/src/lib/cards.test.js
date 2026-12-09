// Issue 114: the old home page stays reachable at https://pretalok.art/cards.
// Run: node --test site/src/lib/cards.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const rules = readFileSync(new URL('../../public/_redirects', import.meta.url), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => l.split(/\s+/));

// Cloudflare _redirects sources: `*` is a splat, `:name` a placeholder.
const matches = (source, path) =>
  new RegExp('^' + source.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:\w+/g, '[^/]+') + '$').test(path);

test('114 · no _redirects rule catches /cards', () => {
  for (const path of ['/cards', '/cards/', '/cards.html']) {
    assert.deepEqual(rules.filter(([source]) => matches(source, path)), [], `${path} must not redirect`);
  }
});

test('114 · build copies dist/index.html to dist/cards.html', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  const [first, ...rest] = scripts.build.split('&&').map((s) => s.trim());
  assert.equal(first, 'vite build', 'build must still start with vite build');
  assert.ok(rest.length, 'build must copy dist/index.html to dist/cards.html after vite build');
  // Run only the post-vite steps against a fake dist/, so no install or Vite run is needed.
  const cwd = mkdtempSync(join(tmpdir(), 'cards-build-'));
  mkdirSync(join(cwd, 'dist'));
  const html = '<!doctype html><script src="./assets/index-abc.js"></script>\n';
  writeFileSync(join(cwd, 'dist/index.html'), html);
  execSync(rest.join(' && '), { cwd, stdio: 'pipe' });
  assert.equal(readFileSync(join(cwd, 'dist/cards.html'), 'utf8'), html);
});

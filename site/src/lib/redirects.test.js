// Issue 113: https://pretalok.art/ opens /v2/ by default.
// Run: node --test site/src/lib/redirects.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rules = readFileSync(new URL('../../public/_redirects', import.meta.url), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => l.split(/\s+/));

// Cloudflare _redirects sources: `*` is a splat, `:name` a placeholder.
const matches = (source, path) =>
  new RegExp('^' + source.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:\w+/g, '[^/]+') + '$').test(path);

test('113 · site/public/_redirects sends exactly / to /v2/ with a 302', () => {
  const home = rules.filter(([source]) => matches(source, '/'));
  assert.deepEqual(home, [['/', '/v2/', '302']]);
  for (const path of ['/v2/', '/v2/index.html', '/index.html', '/data/index.json', '/images/x.webp', '/assets/index-abc.js', '/og.png']) {
    assert.deepEqual(rules.filter(([source]) => matches(source, path)), [], `${path} must not redirect`);
  }
});

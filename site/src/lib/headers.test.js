// Issue 111: immutable caching for Vite's hashed bundles.
// Run: node --test site/src/lib/headers.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function parseHeaders(text) {
  const rules = {};
  let path = null;
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\S/.test(line)) {
      path = line.trim();
      rules[path] ??= {};
    } else if (path) {
      const i = line.indexOf(':');
      rules[path][line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
    }
  }
  return rules;
}

test('111 · site/public/_headers caches /assets/* for a year as immutable', () => {
  const rules = parseHeaders(readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8'));
  assert.equal(rules['/assets/*']?.['cache-control'], 'public, max-age=31536000, immutable');
  for (const path of Object.keys(rules)) {
    if (path === '/assets/*') continue;
    assert.doesNotMatch(rules[path]['cache-control'] ?? '', /immutable/, `${path} is not content-hashed`);
  }
});

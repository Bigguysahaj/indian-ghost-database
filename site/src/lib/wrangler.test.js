// Issue 110: static-only Cloudflare Workers Static Assets config.
// Run: node --test site/src/lib/wrangler.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function parseJsonc(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j;
    } else if (c === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
    } else if (c === '/' && text[i + 1] === '*') {
      i = text.indexOf('*/', i + 2) + 1;
    } else {
      out += c;
    }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, '$1'));
}

test('110 · site/wrangler.jsonc serves dist/ as static assets with no Worker script', () => {
  const text = readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8');
  const cfg = parseJsonc(text);
  assert.equal(cfg.name, 'indian-ghost-database');
  assert.equal(cfg.compatibility_date, '2026-12-08');
  assert.equal(cfg.assets?.directory, './dist');
  assert.equal(cfg.assets?.html_handling, 'auto-trailing-slash');
  assert.equal('main' in cfg, false, 'main would add a billed Worker script');
  assert.equal('run_worker_first' in cfg, false);
  assert.equal('run_worker_first' in cfg.assets, false);
  assert.doesNotMatch(JSON.stringify(cfg), /"cache"\s*:/);
});

// Workers Builds runs `npm run build` and `npx wrangler preview` from the
// repository root even when the dashboard root directory is /site.
// Run: node --test site/src/lib/root-build.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function parseJsonc(text) {
  return JSON.parse(text.replace(/,(\s*[}\]])/g, '$1'));
}

test('112 · repo root build works when Workers ignores the /site root directory', () => {
  const pkg = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));
  assert.match(pkg.scripts.build, /npm ci --prefix site/);
  assert.match(pkg.scripts.build, /npm run build --prefix site/);
  const cfg = parseJsonc(readFileSync(new URL('../../../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(cfg.name, 'indian-ghost-database');
  assert.equal(cfg.assets?.directory, './site/dist');
  assert.equal(cfg.assets?.html_handling, 'auto-trailing-slash');
  assert.equal('main' in cfg, false);
  assert.equal('run_worker_first' in cfg, false);
  assert.equal('cache' in cfg, false);
});

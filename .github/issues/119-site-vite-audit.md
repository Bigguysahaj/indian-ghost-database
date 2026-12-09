# 119 · Update the locked `vite` past the 7.0.0 - 7.3.6 advisory

**Why:** `npm audit` in `site/` reports a high severity advisory for vite 7.0.0 - 7.3.6, and `site/package-lock.json` locks 7.3.6.

## Acceptance
- [ ] Run `npm audit fix` in `site/` (no `--force`), so the lockfile resolves `node_modules/vite` to a patched 7.x above 7.3.6.
- [ ] `site/package.json` keeps `"vite": "^7.0.0"` (no major upgrade).
- [ ] `npm audit` in `site/` no longer lists the vite advisory.
- [ ] `node --test site/src/lib/vite-audit.test.js` passes.

## Test
- File: `site/src/lib/vite-audit.test.js`
- Run: `node --test site/src/lib/vite-audit.test.js`
- Fails today: `site/package-lock.json` locks `node_modules/vite` at `7.3.6`.

## Out of scope
- Other advisories and dependencies. Lockfile changes that come with the vite update, such as its own dependencies, are fine.
- vite 8.

**Labels:** chore, security, good-first-agent

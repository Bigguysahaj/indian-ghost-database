# 118 · Pin `playwright` as a site devDependency

**Why:** the browser tests in `site/src/lib` load `playwright` through `v2-browser.js`, but `site/package.json` does not list it, so they only resolve with `NODE_PATH` set.

## Acceptance
- [ ] `site/package.json` `devDependencies` has `"playwright": "1.64.1"` (exact, no `^`/`~`).
- [ ] `site/package-lock.json` is updated by `npm install` in `site/` and resolves `node_modules/playwright` to `1.64.1`.
- [ ] `site/README.md` has one line saying to run `npx playwright install chromium` once before the tests.
- [ ] `node --test site/src/lib/playwright-dep.test.js` passes.

## Test
- File: `site/src/lib/playwright-dep.test.js`
- Run: `node --test site/src/lib/playwright-dep.test.js`
- Fails today: `site/package.json` has no `playwright` devDependency, the lockfile has no entry, and the README does not mention `npx playwright install chromium`.

## Out of scope
- CI changes.
- Making `v2-browser.js` close its server when the browser launch fails.
- Upgrading any other dependency.

**Labels:** chore, good-first-agent

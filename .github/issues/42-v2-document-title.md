# 42 · The /v2/ document title starts with "Prêt-à-Lok"

**Why:** the browser tab still says "Indian Ghost Database · v2 mockup" after the rename.

Part of: 10. Independent of 36-41 (one line).

## Acceptance
- [ ] `<title>` in `site/v2/index.html` starts with `Prêt-à-Lok` (e.g. `Prêt-à-Lok · The Indian Ghost &amp; Folklore Database`).

## Test
- File: `site/src/lib/v2-title.test.js`, test `42 · ...`
- Run: `node --test --test-name-pattern="^42 " site/src/lib/v2-title.test.js`
- Fails today: `<title> is "Indian Ghost Database · v2 mockup"`.

## Out of scope
- The `<title>` of `/` (`site/index.html`), README, repo name.

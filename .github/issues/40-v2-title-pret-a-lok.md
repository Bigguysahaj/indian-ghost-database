# 40 · The /v2/ heading reads "Prêt-à-Lok"

**Why:** the project is renamed on /v2/; the top-left serif heading still reads "Indian Ghost / Database".

Part of: 10. Independent of 36-39, 41, 42 (markup only).

## Acceptance
- [ ] `<h1 id="title">Indian Ghost<br>Database</h1>` in `site/v2/index.html` becomes `<h1 id="title">Prêt-à-Lok</h1>` (one line, no `<br>`; literal characters or entities both fine).
- [ ] `#title` keeps Cormorant Garamond and `filter: url(#bleed-title)` (same ink-bleed).
- [ ] The existing "page title is ink-bled" test in `site/src/lib/v2-ink.test.js` still passes (it no longer pins the text).

## Test
- File: `site/src/lib/v2-title.test.js`, test `40 · ...`
- Run: `node --test --test-name-pattern="^40 " site/src/lib/v2-title.test.js`
- Fails today: `h1#title text` is "Indian GhostDatabase", not "Prêt-à-Lok".
- Visual check: screenshot of the title (desktop and 390x844) for the PR.

## Out of scope
- The subtitle (41), the document `<title>` (42).
- `/` (`site/index.html`, `App.svelte`), README, repo name.

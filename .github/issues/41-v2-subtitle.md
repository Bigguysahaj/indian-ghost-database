# 41 · A small clean-sans subtitle under the /v2/ title, without the ink-bleed

**Why:** with the new name, visitors need a plain line saying what the site is: "The Indian Ghost & Folklore Database".

Part of: 10. Independent of 36-40, 42 (it does not care what the h1 says).

## Acceptance
- [ ] A new element `id="subtitle"` with text `The Indian Ghost & Folklore Database` sits right after `#title` in `site/v2/index.html`, as a sibling (not inside the h1, so the filter does not reach it).
- [ ] Manrope, `text-transform: uppercase`, positive `letter-spacing`, font size 14px or less, muted colour; no `filter` on it or any ancestor.
- [ ] Left-aligned with the title (within 4px) and its top is within 0-24px below the title's bottom at 1280x720, 390x844 and 844x390.
- [ ] It does not overlap the row: its bottom is above the first figure's art at all three sizes (the landscape phone is tight: about 40px of room).
- [ ] `pointer-events: none` like the title.

## Test
- File: `site/src/lib/v2-title.test.js`, test `41 · ...` (Playwright, headless Chromium, helper `site/src/lib/v2-browser.js`)
- Run: `node --test --test-name-pattern="^41 " site/src/lib/v2-title.test.js`
- Fails today: `an element with id="subtitle" exists`.
- Visual check: screenshot of title + subtitle (desktop, 390x844, 844x390) for the PR.

## Out of scope
- The h1 text (40), the document `<title>` (42).
- `/` (`site/index.html`, `App.svelte`), README, repo name.

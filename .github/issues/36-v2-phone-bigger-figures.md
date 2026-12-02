# 36 · Portrait phones show about 2-2.5 figures per screen width

**Why:** at 390x844 the phone block sets `.lineup { grid-auto-columns: min(19.5vw, 26vh); }`, so each ghost is about 76px wide and too small to read.

Part of: 10. Independent of 37-42 (CSS only).

## Acceptance
- [ ] On portrait phones (e.g. a new `@media (max-width: 800px) and (orientation: portrait)` block in `site/v2/index.html`) the column is about 40vw: the first two figures are 148-195px apart at 390x844.
- [ ] Landscape phones (844x390, touch) keep today's column (about 102px) and desktop is unchanged.
- [ ] The "Pick a ghost" hint still sits 0-48px under the first figure's art at 390x844 (its `top` formula uses the half-figure height, so it needs the new size).
- [ ] The tap column (`.fig::before`) stays at least 44px wide.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `36 · ...` (Playwright, headless Chromium, helper `site/src/lib/v2-browser.js`)
- Run: `node --test --test-name-pattern="^36 " site/src/lib/v2-phone.test.js`
- Fails today: `column at 390x844 is 76px, want 148-195px (~40vw)`.
- Visual check: screenshot at 390x844 and 844x390 for the PR.

## Out of scope
- Where the row starts horizontally (37), names on touch (38), vertical gap under the title (39).

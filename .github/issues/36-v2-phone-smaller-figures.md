# 36 · Portrait phones show slightly smaller figures (~32vw column)

**Why:** the owner wants portrait-phone characters "a tad bit smaller" than the 40vw column shipped for the earlier 36. Supersedes the earlier version of issue 36 ("about 2-2.5 figures per screen width", ~40vw).

Part of: 10. Independent of 37-42 (CSS only).

## Acceptance
- [ ] In the portrait-phone block (`@media (max-width: 800px) and (orientation: portrait)` in `site/v2/index.html`) the column is about 32vw: the first two figures' left edges are 117-137px apart (30-35vw) at 390x844.
- [ ] Landscape phones (844x390, touch) keep today's column (about 102px) and desktop is unchanged.
- [ ] The "Pick a ghost" hint still sits 0-48px under the first figure's art at 390x844 (its `top` formula uses the half-figure height, so it follows the new size).
- [ ] The tap column (`.fig::before`) stays at least 44px wide.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `36 · portrait phones show slightly smaller figures (~32vw column)` (Playwright, headless Chromium, helper `site/src/lib/v2-browser.js`)
- Run: `node --test --test-name-pattern="^36 " site/src/lib/v2-phone.test.js`
- Fails today: `column at 390x844 is 156px, want 117-137px (30-35vw, ~32vw)`.
- Visual check: screenshot at 390x844 and 844x390 for the PR.

## Out of scope
- Horizontal centring (37), names on touch (38), vertical centring (39).

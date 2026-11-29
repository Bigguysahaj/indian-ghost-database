# 24 · Landscape phones get the phone layout

**Why:** at 844x390 the only breakpoint (`max-width: 800px`) misses, so figures are about 63px wide with a tap column of about 29px, which is below the 44px touch minimum.

Part of: 10. Independent of the other issues (CSS only).

## Acceptance
- [ ] The phone `@media` block in `site/v2/index.html` also matches short touch screens, for example `@media (max-width: 800px), (max-height: 500px) and (pointer: coarse) { ... }`.
- [ ] Every height-based alternative also requires `pointer: coarse` or `hover: none`, so a short desktop window with a mouse keeps the desktop layout.
- [ ] At 844x390 the tap column (`.fig::before`) is at least 44px wide.
- [ ] Desktop layout is unchanged, and the row still starts with the first figure at the horizontal centre.

## Test
- File: `site/src/lib/v2-layout.test.js`, test `24 · ...`
- Run: `node --test --test-name-pattern="^24 " site/src/lib/v2-layout.test.js`
- Fails today because the phone block only has `max-width: 800px`.
- Manual check: in Chromium device mode at 844x390 with touch, figures use the phone column size, and the desktop at 1280x720 looks the same as before.

## Out of scope
- Fitting the detail sheet on short screens (25).
- New art (12).

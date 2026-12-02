# 37 · On portrait phones the row starts at the left gutter

**Why:** `.lineup` padding-left is `calc(50vw - var(--pad) + .6vw)`, so on a 390px phone the left half of the screen is empty and only about 2 figures show.

Part of: 10. Independent of 36, 38-42 (CSS only).

## Acceptance
- [ ] At 390x844 the first figure's art (`.fig .portrait`) starts at x = 0-48px (the `--pad` gutter) on load.
- [ ] The "Pick a ghost" hint (`#hint`) moves with it and starts inside the first figure's art horizontally.
- [ ] The right padding still lets the last ghost scroll fully into view (and `centre()` can still centre a picked ghost).
- [ ] Landscape phones (844x390) and desktop (1280x720) still start with the first figure near the centre (40-55% / 40-50% of width).

## Test
- File: `site/src/lib/v2-phone.test.js`, test `37 · ...`
- Run: `node --test --test-name-pattern="^37 " site/src/lib/v2-phone.test.js`
- Fails today: `first figure's art starts at x=192 at 390x844, want 0-48 (the --pad gutter)`.
- Visual check: screenshot at 390x844 for the PR.

## Out of scope
- Figure size (36), names (38), vertical position (39).
- Desktop / landscape start position.

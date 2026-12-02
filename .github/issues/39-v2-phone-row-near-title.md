# 39 · On portrait phones the row sits close under the title

**Why:** at 390x844 there is about 340px of blank space between the title and the row, so the page looks empty above the ghosts.

Part of: 10. Independent of 36-38 and 40-42 (CSS only). If 41 has landed, the gap is measured from the subtitle.

## Acceptance
- [ ] At 390x844 the gap from the bottom of `#title` (or `#subtitle` if present) to the top of the first figure's art is 16px to 12svh (about 101px).
- [ ] The "Pick a ghost" hint still sits 0-48px under the first figure's art.
- [ ] Landscape phones (844x390) keep the row where it is today (art top about 182px, within 10px).
- [ ] Desktop is unchanged.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `39 · ...`
- Run: `node --test --test-name-pattern="^39 " site/src/lib/v2-phone.test.js`
- Fails today: `gap title->row at 390x844 is 339px, want 16-101px (<= 12svh)`.
- Visual check: screenshot at 390x844 for the PR.

## Out of scope
- Figure size (36), horizontal start (37), captions (38).
- The detail sheet layout.

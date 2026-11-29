# 27 · Opening the phone sheet does not move the row underneath

**Why:** `.open .lineup { padding-left: 2vw }` also applies on phones, so the row hidden under the sheet shifts, and after closing it is not where the user left it.

Part of: 10. Independent of the other issues (CSS only).

## Acceptance
- [ ] The phone `@media` block sets `.open .lineup { padding-left: calc(50vw - var(--pad) + .6vw); }`, which is the same value as the closed row's padding-left. If the base value changes, the two must still match.
- [ ] On phones, opening and closing a ghost leaves `#stage.scrollLeft` and the figures' on-screen positions unchanged.
- [ ] On desktop the row still glides left when a ghost is opened.

## Test
- File: `site/src/lib/v2-layout.test.js`, test `27 · ...`
- Run: `node --test --test-name-pattern="^27 " site/src/lib/v2-layout.test.js`
- Fails today because the phone block does not override `.open .lineup`.
- Manual check: at 390x844, swipe to the middle of the row, open a ghost and close it. The same figures are on screen in the same places.

## Out of scope
- The desktop bug where opening a ghost after scrolling shifts it out of view.

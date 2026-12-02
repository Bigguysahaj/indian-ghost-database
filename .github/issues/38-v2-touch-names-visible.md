# 38 · On touch screens each figure shows its name as a small caption below it

**Why:** names only appear on hover/focus (`.fig::after`), so on touch nobody can tell which ghost they are looking at.

Part of: 10. Independent of 36, 37, 39-42 (CSS only).

## Acceptance
- [ ] Under `@media (hover: none)` every `.fig::after` (the `attr(aria-label)` name) is visible without interaction (`opacity: 1`).
- [ ] On touch the caption sits below the figure's art (its `top` is at or below the bottom of `.portrait`), not above it.
- [ ] A caption is never wider than its column (e.g. `max-width: 100%` + ellipsis, or wrapping), so neighbouring names don't overlap.
- [ ] Applies to portrait (390x844) and landscape (844x390) touch screens.
- [ ] Desktop (`hover: hover`) is unchanged: the name is hidden at rest and rises on hover/focus.
- [ ] Manual: the "Pick a ghost" hint is not covered by the first caption.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `38 · ...`
- Run: `node --test --test-name-pattern="^38 " site/src/lib/v2-phone.test.js`
- Fails today: `390x844: "Aacheri" caption visible without hover` (opacity is `0`).
- Visual check: screenshot at 390x844 for the PR.

## Out of scope
- The hover branch/fact (`.branch`) on touch.
- Figure size (36) and row start (37).

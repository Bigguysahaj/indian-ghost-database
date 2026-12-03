# 38 · On touch screens only the centre-most figure shows its name

**Why:** owner: "Only the centre-most character on phone should have its name visible." Today every figure is captioned on touch, which is noisy; one name should tell you which ghost is in front of you.

Supersedes the earlier 38 (every figure captioned on touch). Part of: 10. Independent of 36, 37, 39-42.

## Acceptance
- [ ] On touch screens (`@media (hover: none)`), exactly one `.fig::after` caption is visible (`opacity: 1`): the figure whose `.portrait` centre is horizontally closest to the `#stage` centre. Every other caption has `opacity: 0`.
- [ ] At load that is the first figure (the stage starts with it centred).
- [ ] Scrolling the stage moves the caption: after `scroll` and a couple of animation frames (plus the opacity transition), the newly centre-most figure (e.g. the 5th) is the only one captioned. Also recomputed on resize/load.
- [ ] The caption is still the ghost's name (`attr(aria-label)`), sits below the art (`top` >= `.portrait` bottom - 2px) and is no wider than its column.
- [ ] Applies to portrait (390x844) and landscape (844x390) touch screens.
- [ ] Desktop (`hover: hover`) is unchanged: names hidden at rest, rising on hover/focus.
- [ ] Manual: the "Pick a ghost" hint is not covered by the first caption.

Hint (not required): a small script toggles a `.centred` class on the nearest `.fig` on scroll (rAF-throttled), resize and load; under `(hover: none)` the CSS keeps `.fig::after` at `opacity: 0` and shows it only for `.fig.centred::after`.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `38 · on touch screens only the centre-most figure shows its name`
- Run: `node --test --test-name-pattern="^38 " site/src/lib/v2-phone.test.js`
- Fails today: `390x844 at load: only the centre-most "Aacheri" should show its name; 84 visible: Aacheri=1, Aayeri=1, Adam Bhediya=1, Ateswar=1, ...` (every caption is at `opacity: 1`).
- Visual check: screenshots at 390x844 at load and after scrolling a few figures, for the PR.

## Out of scope
- The hover branch/fact (`.branch`) on touch.
- Snapping the row to a figure, or tick sounds tied to the centre figure.
- Figure size (36), horizontal centring (37), vertical centring (39).

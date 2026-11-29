# 29 · Touching the stage stops a running glide

**Why:** found by reading the code. A finger that lands on `#stage` during a JS glide (from an edge tap) does not call `stopGlide()`, so the glide keeps writing `scrollLeft` and fights the swipe.

Part of: 10. Depends on: 21.

## Acceptance
- [ ] `stage.addEventListener('pointerdown', stopGlide)` (or `stage.onpointerdown = stopGlide`) is in `site/v2/index.html`.
- [ ] A touch or mouse press during a glide stops it where it is. Native scrolling then takes over without a jump.
- [ ] Click-to-scroll on the edges and click-to-open on figures still work, because `pointerdown` does not `preventDefault`.

## Test
- File: `site/src/lib/v2-layout.test.js`, test `29 · ...`
- Run: `node --test --test-name-pattern="^29 " site/src/lib/v2-layout.test.js`
- Fails today because nothing on `#stage` listens for `pointerdown`.
- Manual check: at 390x844 with touch, tap →, then put a finger on the row during the glide. The row stops under the finger.

## Out of scope
- Momentum after the swipe (native scrolling already does this).

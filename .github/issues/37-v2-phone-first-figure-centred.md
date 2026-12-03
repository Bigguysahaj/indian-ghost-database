# 37 · On portrait phones the first figure is centred horizontally

**Why:** the owner wants the ghost kept in the centre on portrait phones ("we don't want to add anything else"); today the row starts at the left gutter. Supersedes the earlier version of issue 37 ("row starts at the left gutter").

Part of: 10. Independent of 36, 38-42 (CSS only).

## Acceptance
- [ ] At 390x844 the first figure's art (`.fig .portrait`) has its horizontal centre ((left+right)/2) within ±12px of 195 on load.
- [ ] The "Pick a ghost" hint (`#hint`) sits under the first figure: its left edge is between the art's left and right edges.
- [ ] The last ghost can still be scrolled fully into view (and `centre()` can still centre a picked ghost).
- [ ] Landscape phones (844x390) and desktop (1280x720) are unchanged: first figure starts at 40-55% / 40-50% of the width.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `37 · on portrait phones the first figure is centred horizontally`
- Run: `node --test --test-name-pattern="^37 " site/src/lib/v2-phone.test.js`
- Fails today: `first figure's art centre is x=102 at 390x844, want 183-207 (screen centre 195)`.
- Visual check: screenshot at 390x844 for the PR.

## Out of scope
- Figure size (36), names (38), vertical position (39).
- Desktop / landscape start position.

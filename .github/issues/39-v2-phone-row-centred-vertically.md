# 39 · On portrait phones the row is centred vertically

**Why:** the owner wants the ghost kept centred on portrait phones; today the row is pulled up close under the title. Supersedes the earlier version of issue 39 ("row sits close under the title").

Part of: 10. Independent of 36-38 and 40-42 (CSS only).

## Acceptance
- [ ] At 390x844 the first figure's art vertical centre ((top+bottom)/2) is between 0.45 and 0.65 x 844 (380-549px), i.e. around 57svh as the desktop rule gives (stage `padding-top: 14svh`, `align-items: center`).
- [ ] The art does not overlap or crowd the heading: art top > bottom of `#subtitle` (or `#title`) + 16px.
- [ ] The "Pick a ghost" hint still sits 0-48px under the first figure's art.
- [ ] Landscape phones (844x390) keep the row where it is today (art top about 182px, within 10px). Desktop is unchanged.

## Test
- File: `site/src/lib/v2-phone.test.js`, test `39 · on portrait phones the row is centred vertically`
- Run: `node --test --test-name-pattern="^39 " site/src/lib/v2-phone.test.js`
- Fails today: `first figure's art centre is y=240 at 390x844, want 380-549px (0.45-0.65 x 844, ~57svh)`.
- Visual check: screenshot at 390x844 for the PR.

## Out of scope
- Figure size (36), horizontal centring (37), captions (38).
- The detail sheet layout.

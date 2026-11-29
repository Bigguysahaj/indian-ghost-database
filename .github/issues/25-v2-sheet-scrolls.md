# 25 · The phone detail sheet fits or scrolls vertically

**Why:** at 844x390 and 320x568 the sheet's art touches the top, its content runs off the bottom, and the sheet cannot scroll.

Part of: 10. Depends on: 24 (so the landscape phone gets the sheet at all). CSS only.

## Acceptance
- [ ] In the phone `@media` block:
  - `#panel` gets `overflow-y: auto`.
  - `#panel` uses `justify-content: safe center`, so tall content starts at the top instead of being clipped above the scroll area.
  - `#art` is capped by the screen height, for example `width: min(100%, 440px, 40svh)`.
  - `#close` is `position: fixed` (or `sticky`), so the sheet can always be closed while it scrolls.
- [ ] At 844x390 and 320x568 the art, name, teaser and note are all reachable by scrolling the sheet, and nothing is cut off at the top.
- [ ] The desktop side panel is unchanged.

## Test
- File: `site/src/lib/v2-layout.test.js`, test `25 · ...`
- Run: `node --test --test-name-pattern="^25 " site/src/lib/v2-layout.test.js`
- Fails today because the phone `#panel` has no `overflow-y`.
- Manual check: open a ghost at 844x390 and at 320x568 with touch. The sheet scrolls to the note, and × stays in the corner.

## Out of scope
- Hiding the arrows over the sheet (26).
- Changing the sheet's text or adding text.

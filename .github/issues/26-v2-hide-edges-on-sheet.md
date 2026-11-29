# 26 · Hide the edge arrows while the phone sheet is open

**Why:** on phones `#prev` and `#next` stay on top of the full-screen sheet, and tapping them scrolls the row hidden underneath.

Part of: 10. Independent of the other issues (CSS only).

## Acceptance
- [ ] The phone `@media` block has `.open .edge { display: none; }`. That hides the arrows, makes them untappable and removes them from the tab order.
- [ ] After closing the sheet, the arrows come back, and their state from `syncEdges()` (`[hidden]` at either end) is still correct.
- [ ] On desktop the arrows stay visible beside the side panel.

## Test
- File: `site/src/lib/v2-layout.test.js`, test `26 · ...`
- Run: `node --test --test-name-pattern="^26 " site/src/lib/v2-layout.test.js`
- Fails today because no phone rule hides `.edge` while `.open` is set.
- Manual check: at 390x844, open a ghost. No arrow shows over the sheet. Close it and the → arrow is back.

## Out of scope
- Arrow keys while the sheet is open.
- Keeping the row in place (27).

# 102 · `review.js` `rowsFor()` puts the current and proposed values side by side

**Why:** the page logic is testable without a browser, and the page itself stays thin.

Part of: 80. Depends on: none (pure JS).

## Acceptance
- [ ] New `site/src/lib/review.js` exports `rowsFor(proposals, ghosts, sources)`. It returns open proposals only, oldest `proposed_on` first then by id, as `{id, kind, target, field, current, proposed, sources: [{id, title, url}]}`.
- [ ] `claim_change`: `current` is the official claim value (or `null` if the ghost or claim is missing), and `proposed` is `proposed.value`.
- [ ] `new_ghost`: `current` is `null`, and `proposed` is the name followed by each populated claim as `"<fieldLabel>: <value>"`, joined by `\n`.
- [ ] A source not in `sources` becomes `{id, title: id, url: null}`.

## Test
- File: `site/src/lib/review.test.js`
- Run: `node --test --test-name-pattern="^102 " site/src/lib/review.test.js`
- Fails today: `site/src/lib/review.js` does not exist.

## Out of scope
- Rendering (103).

**Labels:** review-gate, site

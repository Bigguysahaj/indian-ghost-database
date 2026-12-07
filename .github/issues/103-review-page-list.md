# 103 · Read-only `/review/` page lists open proposals

**Why:** the owner can see what is waiting, with the current and proposed values side by side, on the website.

Part of: 80. Depends on: 101, 102.

## Acceptance
- [ ] New `site/review/index.html`, added to `vite.config.js` inputs as `review`. It is built like `/v2/` (an inline module that imports `../src/lib/ghosts.js` and `../src/lib/review.js`).
- [ ] It loads `../data/proposals.json` plus ghosts and sources with `loadData('../')`, and renders one `<article class="proposal" data-id="<id>">` per row in `rowsFor` order, each with a `.current` and a `.proposed` element and an `a.source` link for each source that has a URL.
- [ ] With no open proposals, `#empty` is shown with the text "No open proposals".
- [ ] Plain readable layout. A screenshot goes in the PR body.

## Test
- File: `site/src/lib/review-page.test.js`
- Run: `node --test --test-name-pattern="^103 " site/src/lib/review-page.test.js`
- Fails today: there is no `site/review/index.html` (404) and no Vite input.

## Out of scope
- Buttons and sending (105).
- Linking `/review/` from `/` or `/v2/`.
- Access control (the page is public, and decisions only count once imported).

**Labels:** review-gate, site

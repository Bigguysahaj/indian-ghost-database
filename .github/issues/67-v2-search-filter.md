# 67 · `/v2/`: text search and faceted filters with shareable URLs

**Why:** phase 3 (part of 65). Lets readers answer "find a Bengal ghost that lives in water and calls people at night".

Depends on: 63 (facets). Text search can ship first.

## Acceptance
- [ ] A search box matches names, aliases and claim text (case- and diacritic-insensitive).
- [ ] Facet chips come from `data/taxonomy.json`; facets combine with AND within the query.
- [ ] State lives in the URL (`?q=&region=&habitat=`), so reloading or sharing restores it.
- [ ] Keyboard accessible; respects reduced motion; a count of results is shown.
- [ ] Works with the current continuous-row layout (#14) without breaking glide or scroll behaviour.

## Files
`site/v2/index.html` (or its Svelte rebuild), `site/src/lib/search.js`, `site/src/lib/search.test.js`.

## Test
`node --test site/src/lib/search.test.js`: query, facet and URL round-trip cases.

## Out of scope
A server-side index.

**Labels:** v2, feature

# 77 · Add `extensions.places` with validator and the first 15 pins

**Why:** phase 6 (part of 76).

## Acceptance
- [ ] Each place record is `{name, lat, lon, precision: district|town|site, kind: haunt|shrine|region, source_ids, visit_note}`.
- [ ] The validator fails on missing `source_ids`, or on a `site`-precision pin of `kind: haunt` with no published public source.
- [ ] 15 ghosts get district-level pins from their location claims.
- [ ] Private homes and community burial grounds are never pinned (stated in CONTRIBUTING).

## Files
`data/ghosts.json`, `scripts/catalogue.py`, `scripts/tests/`, `CONTRIBUTING.md`.

## Test
A unit test for the validator, plus `catalogue.py --check`.

## Out of scope
A map UI (follow-up issue).

**Labels:** v2, feature

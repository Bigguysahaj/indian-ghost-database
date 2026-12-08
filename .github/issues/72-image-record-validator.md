# 72 · Record image kind, creator and licence per ghost, and validate it

**Why:** phase 4 (part of 71). Makes licensing auditable before launch.

## Acceptance
- [ ] `extensions.visual_reference` gains `kind` (`ai_concept`, `commissioned`, `public_domain_historical`, `photo_of_site`), `creator`, `licence`, `source_url` and `review_note`. The existing entries are backfilled as `ai_concept`.
- [ ] The validator fails if a ghost has a crop or cutout file with no `kind` or `licence`.
- [ ] `/v2/` and the modal show a small "AI concept art" or credit line from these fields.

## Files
`data/ghosts.json`, `scripts/catalogue.py`, `scripts/tests/`, `site/`.

## Test
A new unit test, plus `python3 scripts/catalogue.py --check`.

## Out of scope
Generating new images.

**Labels:** v2, feature

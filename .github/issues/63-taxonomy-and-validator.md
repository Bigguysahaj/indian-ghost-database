# 63 · Add `data/taxonomy.json` and validate `extensions.tags`

**Why:** phase 2 (part of 62). A controlled vocabulary keeps filters consistent across 100+ ghosts.

## Acceptance
- [ ] `data/taxonomy.json` defines facets: `type`, `region`, `origin_text`, `death_type`, `behaviour`, `threat`, `appearance`, `habitat`, `time`, `gender`, `protection`. Each term has an `id`, a `label` and a one-line `definition`. Starting terms are listed in ROADMAP phase 2.
- [ ] Tags live at `extensions.tags` as a list of `{facet, term, source_ids, claim}`, where `claim` names the claim field the tag is drawn from.
- [ ] `scripts/catalogue.py --check` (or a new `scripts/taxonomy.py --check`) fails on unknown facets or terms, unresolved `source_ids`, or a `claim` field that is `null`.
- [ ] Two example ghosts are tagged (Aacheri plus one more).

## Files
`data/taxonomy.json`, `scripts/catalogue.py` or `scripts/taxonomy.py`, `scripts/tests/test_taxonomy.py`, `data/ghosts.json`.

## Test
`python3 -m unittest scripts/tests/test_taxonomy.py`. It must fail on an unknown term and pass on the two examples.

## Out of scope
Changes to `schema/ghosts.schema.json` (version bump later); the UI.

**Labels:** v2, feature, good-first-agent

# 106 · PR #22 candidates become `new_ghost` proposals

**Why:** the 20 researched candidates enter the review queue instead of being promoted by hand into `data/ghosts.json`.

Part of: 80. Depends on: **PR #22 merged**, plus 81-90 and 101.

## Acceptance
- [ ] For each of the 20 entries in `data/candidates.json`, there is exactly one open `new_ghost` proposal (made with `proposals.py new`). Its `proposed` is the entry template with the candidate's `id`, `name` and `aliases`, `seed_reference: null`, `research_status: "name_only"` and all claims unknown. `source_ids` are the candidate's, and `extensions.candidate` keeps `kind`, `region`, `hook`, `evidence_level`, `locator`, `overlaps` and `cautions`.
- [ ] `data/candidates.json` keeps its shape for `research_docs.py`, but `candidates` is `[]` and `note` points to `data/proposals/`.
- [ ] The 84 official ghosts are unchanged. `proposals.py --check`, `catalogue.py --check` and `research_docs.py --check` pass. `site/public/data/proposals.json` is regenerated.

## Test
- File: `scripts/tests/test_candidate_migration.py`
- Run: `python3 -m unittest scripts/tests/test_candidate_migration.py`
- Fails today: there are no proposals, and on `main` there is no `data/candidates.json` (`test_106_official_roster_unchanged` already passes as a guard).

## Out of scope
- Filling claims from the sources (research, done as edits to the proposal before approval).
- Approving any of them (the owner, after 68 placeholder art lands).
- Re-pointing issues 69/70.

**Labels:** review-gate, research

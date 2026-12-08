# 94 · `apply_decisions.py` regenerates the catalogue and the site copy

**Why:** after the roster changes, `GHOSTS.md`, `ghosts/*.md`, `data/index.json` and `site/public/data/` must match it, or `catalogue.py --check` fails.

Part of: 80. Depends on: 91.

## Acceptance
- [ ] When at least one proposal was applied, the script then runs the same steps as `python3 scripts/catalogue.py` and `python3 scripts/sync_site.py`, rooted at the script's own repo.
- [ ] Afterwards `catalogue.py --check` passes, and `ghosts/<id>.md` and `site/public/data/ghosts.json` show the new value.

## Test
- File: `scripts/tests/test_apply_decisions.py`
- Run: `python3 -m unittest scripts/tests/test_apply_decisions.py -k test_94`
- Fails today: `scripts/apply_decisions.py` does not exist.

## Out of scope
- `research_docs.py` regeneration (PR #22). Add it when that PR merges.

**Labels:** review-gate

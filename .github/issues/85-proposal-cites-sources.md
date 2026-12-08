# 85 · Every proposal cites at least one known source

**Why:** the review page links `source_ids` so the owner can check them. An empty or misspelt list leaves the owner nothing to check.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] For an open proposal, `--check` fails if `source_ids` is empty or names an id not in `data/references.json` or `research/evidence.json`. The message names the proposal and the unknown ids.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_85`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Requiring the top-level list to match the claim's own `source_ids`.

**Labels:** review-gate

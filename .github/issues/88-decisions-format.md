# 88 · `data/decisions.json` format check

**Why:** a mistyped decision (wrong id, a second verdict, no review issue) must be caught before `apply_decisions.py` acts on it.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] Commit `data/decisions.json` as `{"decisions": []}`. A missing file counts as empty.
- [ ] `proposals.py --check` fails, with a message containing `decisions`, when an entry has a missing or unknown key, an unknown `proposal_id`, `decision` not `approve`/`reject`, a second decision for the same proposal, `review_issue` not a positive integer, `decided_on` not `YYYY-MM-DD`, or `note` not a string.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_88`
- Fails today: `scripts/proposals.py` and `data/decisions.json` do not exist.

## Out of scope
- Append-only enforcement (98, needs git history).
- Checking who wrote the review issue (follow-up in 80).

**Labels:** review-gate

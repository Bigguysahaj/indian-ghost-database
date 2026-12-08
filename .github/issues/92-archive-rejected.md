# 92 · `apply_decisions.py` archives rejected proposals

**Why:** a rejected proposal must leave the review queue without touching the roster.

Part of: 80. Depends on: 91.

## Acceptance
- [ ] A `reject` decision for an `open` proposal sets its `status` to `rejected`. No other key changes, and `data/ghosts.json` stays byte-identical.

## Test
- File: `scripts/tests/test_apply_decisions.py`
- Run: `python3 -m unittest scripts/tests/test_apply_decisions.py -k test_92`
- Fails today: `scripts/apply_decisions.py` does not exist.

## Out of scope
- Deleting or moving archived proposals.

**Labels:** review-gate

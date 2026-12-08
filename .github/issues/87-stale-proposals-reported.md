# 87 · `--check` lists stale proposals without failing

**Why:** when the official value moves on, a proposal written against the old value must be visible, but one stale proposal should not block everyone else's checks.

Part of: 80. Depends on: 81, 82.

## Acceptance
- [ ] `proposals.py` gets `base_hash(value)` (the rule in 80) and computes the current value per kind.
- [ ] `--check` prints one line containing `stale` and the id for each open proposal whose `base` no longer matches, and still exits 0.
- [ ] Fresh proposals are not listed as stale.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_87`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Refusing to apply stale proposals (93).
- Showing stale proposals on `/review/`.

**Labels:** review-gate

# 98 · The gate keeps `data/decisions.json` append-only

**Why:** rewriting an earlier decision (a reject turned into an approve) would turn a past "no" into a "yes".

Part of: 80. Depends on: 96.

## Acceptance
- [ ] The gate fails, with a message naming `data/decisions.json`, unless the base list is an exact prefix of B's list (no edits, removals or reordering).

## Test
- File: `scripts/tests/test_gate.py`
- Run: `python3 -m unittest scripts/tests/test_gate.py -k test_98`
- Fails today: `scripts/gate.py` does not exist.

## Out of scope
- Rewriting history on `main`.

**Labels:** review-gate

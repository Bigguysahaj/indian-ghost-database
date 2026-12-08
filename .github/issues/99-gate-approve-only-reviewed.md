# 99 · The gate approves only proposals that were open and unchanged on the base

**Why:** the owner reviews what `/review/` shows, which is `main`. A proposal added or edited in the same branch as its approval was never seen.

Part of: 80. Depends on: 97.

## Acceptance
- [ ] For each new decision, the proposal must exist at the base with `status: "open"` and be identical at B except for `status`. Otherwise the gate exits 1, naming the proposal.
- [ ] The replay in 97 uses the base version of the proposal.

## Test
- File: `scripts/tests/test_gate.py`
- Run: `python3 -m unittest scripts/tests/test_gate.py -k test_99`
- Fails today: `scripts/gate.py` does not exist.

## Out of scope
- Checking the review issue's author (follow-up in 80).

**Labels:** review-gate

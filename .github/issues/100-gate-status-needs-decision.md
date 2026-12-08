# 100 · The gate lets a proposal leave `open` only through a decision

**Why:** an agent closing or deleting someone else's proposal would hide it from the owner.

Part of: 80. Depends on: 96.

## Acceptance
- [ ] A proposal that is `open` at the base and is deleted, or is no longer `open` at B, needs a new decision in the range. Otherwise the gate exits 1, naming the proposal.
- [ ] Rejecting with a decision passes.

## Test
- File: `scripts/tests/test_gate.py`
- Run: `python3 -m unittest scripts/tests/test_gate.py -k test_100`
- Fails today: `scripts/gate.py` does not exist.

## Out of scope
- A "withdraw" decision type for agents.

**Labels:** review-gate

# 89 · `catalogue.py --check` also runs the proposal check

**Why:** AGENTS.md already tells agents to run `catalogue.py --check` after every edit, so a bad proposal is caught without a new habit.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] `python3 scripts/catalogue.py --check` (and the plain run) calls the same check as `proposals.py --check` and fails, naming the proposal, when that check fails.
- [ ] With valid or no proposals, the output is unchanged.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_89`
- Fails today: `catalogue.py` ignores `data/proposals/`.

## Out of scope
- CI wiring (on hold, see 80).

**Labels:** review-gate

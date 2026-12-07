# 97 · The gate passes when the change replays exactly the approved proposals

**Why:** a roster change is allowed only if it equals the base roster plus the newly approved proposals, so nothing can be added on the side.

Part of: 80. Depends on: 84, 96.

## Acceptance
- [ ] New decisions are the entries of `data/decisions.json` at B beyond those at the base.
- [ ] The gate replays each new `approve` on the base `data/ghosts.json` with `proposals.apply_one`. The result (ignoring `updated`) must equal B's roster. Otherwise it exits 1, naming the differing ghost ids.
- [ ] An approved proposal whose `status` at B is not `applied` fails, naming the proposal ("run apply_decisions.py").

## Test
- File: `scripts/tests/test_gate.py`
- Run: `python3 -m unittest scripts/tests/test_gate.py -k test_97`
- Fails today: `scripts/gate.py` does not exist.

## Out of scope
- Append-only (98), provenance (99), status changes (100).

**Labels:** review-gate

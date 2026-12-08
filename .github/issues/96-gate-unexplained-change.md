# 96 · `gate.py RANGE` fails on unexplained `data/ghosts.json` changes

**Why:** a local check that any branch can run before its PR: did this branch touch the roster without the owner?

Part of: 80. Depends on: 81.

## Acceptance
- [ ] New stdlib `scripts/gate.py A...B`. It reads files with `git show <rev>:<path>` at `git merge-base A B` and at `B`.
- [ ] Exit 0 (`gate: ok`) when `data/ghosts.json` is unchanged, ignoring the top-level `updated` field.
- [ ] Otherwise, if no new approve decision explains the change, exit 1 with a message naming `data/ghosts.json` and the changed ghost ids.

## Test
- File: `scripts/tests/test_gate.py`
- Run: `python3 -m unittest scripts/tests/test_gate.py -k test_96`
- Fails today: `scripts/gate.py` does not exist.

## Out of scope
- Explaining changes with decisions (97).
- CI wiring (on hold, see 80).

**Labels:** review-gate

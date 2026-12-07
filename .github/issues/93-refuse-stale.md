# 93 · `apply_decisions.py` refuses stale proposals, all or nothing

**Why:** an approval of a proposal written against an old value would silently overwrite newer work.

Part of: 80. Depends on: 87, 91.

## Acceptance
- [ ] If any approved open proposal's `base` no longer matches the current official value, the script exits 1. The message names the proposal and says `stale`. Nothing is written: no `data/ghosts.json` change and no status change, even for the fresh proposals in the same run.

## Test
- File: `scripts/tests/test_apply_decisions.py`
- Run: `python3 -m unittest scripts/tests/test_apply_decisions.py -k test_93`
- Fails today: `scripts/apply_decisions.py` does not exist.

## Out of scope
- Auto-rebasing stale proposals.

**Labels:** review-gate

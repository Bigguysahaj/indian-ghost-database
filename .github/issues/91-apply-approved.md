# 91 · `apply_decisions.py` applies approved proposals to `data/ghosts.json`, once

**Why:** one script, and only that script, turns the owner's approvals into roster changes.

Part of: 80. Depends on: 84, 88.

## Acceptance
- [ ] New `scripts/apply_decisions.py`. It first runs the proposal check, then walks `data/decisions.json` in order. Each `approve` whose proposal is still `open` is applied with `apply_one`, and that proposal's `status` becomes `applied`. No other key changes.
- [ ] It writes `data/ghosts.json` in the current style (`json.dumps(indent=2, ensure_ascii=False)` plus a newline). New ghosts go at the end.
- [ ] Proposals with no decision are untouched.
- [ ] Running it again changes nothing (idempotent).

## Test
- File: `scripts/tests/test_apply_decisions.py`
- Run: `python3 -m unittest scripts/tests/test_apply_decisions.py -k test_91`
- Fails today: `scripts/apply_decisions.py` does not exist.

## Out of scope
- Rejects (92), stale proposals (93), regeneration (94), importing decisions (95).

**Labels:** review-gate

# 84 · An open proposal must keep `data/ghosts.json` valid when applied

**Why:** reusing `catalogue.validate` in memory catches bad claims, unknown claim sources and schema errors with no new rules.

Part of: 80. Depends on: 81, 82, 83.

## Acceptance
- [ ] `proposals.py` gets a pure `apply_one(data, proposal) -> new data` per kind. It sets `claims[field]` for `claim_change`, appends `proposed` for `new_ghost`, and never mutates its input.
- [ ] For each open proposal, `--check` applies it to a copy of `data/ghosts.json` and runs `catalogue.validate` (schema, null/unknown rules, populated claims need sources, claim sources exist, `name_only` with no populated claims). Any error fails the check, naming the proposal id.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_84`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Checking proposals against each other (each one is validated against the official data alone).

**Labels:** review-gate

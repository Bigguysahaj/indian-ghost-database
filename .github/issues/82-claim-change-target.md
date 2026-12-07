# 82 · `claim_change` must target an official ghost and a known claim

**Why:** a claim change for a misspelt ghost or field would silently do nothing, or add a junk field.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] For an open `claim_change`, `--check` fails, naming the id, if `target` is not an id in `data/ghosts.json` or `field` is not one of the 14 claim names (`CLAIM_FIELDS`).
- [ ] `field: "abilities"` (or `weaknesses`/`triggers`) is rejected with a hint that design ideas go in `game_design_notes`.
- [ ] Proposals that are already `applied` or `rejected` are only shape-checked.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_82`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Whether the proposed claim is valid (84).

**Labels:** review-gate

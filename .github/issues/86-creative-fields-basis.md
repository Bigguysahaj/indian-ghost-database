# 86 · Abilities, weaknesses and triggers must be `creative_interpretation`

**Why:** AGENTS.md says these are invented, never sourced lore. Today nothing stops an agent from hiding them under `extensions`.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] For an open proposal, `--check` walks `proposed` at any depth. Every key named `abilities`, `weaknesses` or `triggers` must be a list of objects that each have `"basis": "creative_interpretation"`. Otherwise the check fails, naming the proposal.
- [ ] A correctly marked list passes.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_86`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- `game_design_notes` (the schema already enforces its `basis`).
- Dossier Markdown (`research/ghosts/*.md`).

**Labels:** review-gate

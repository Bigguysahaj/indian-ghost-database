# 79 · Export a character sheet per ghost (`docs/kits/<id>.md` and JSON)

**Why:** phase 7 (part of 78).

Depends on: phase 1 dossiers; tags (63) improve it but are optional.

## Acceptance
- [ ] `scripts/kits.py` writes `docs/kits/<id>.md` and `data/kits/<id>.json` with these sections: Lore (sourced claims with citations), Tags, Regional variants, Story hooks (from `cool_fact`/`origin_story`), and Design notes (only `game_design_notes`, labelled `creative_interpretation`).
- [ ] Ghosts with fewer than 3 populated claims get a "research incomplete" banner.
- [ ] `--check` mode is added to CI.

## Files
`scripts/kits.py`, `scripts/tests/test_kits.py`, `docs/kits/`, `data/kits/`, `.github/workflows/validate.yml`.

## Test
`python3 -m unittest scripts/tests/test_kits.py`

## Out of scope
Combat statistics.

**Labels:** feature, good-first-agent

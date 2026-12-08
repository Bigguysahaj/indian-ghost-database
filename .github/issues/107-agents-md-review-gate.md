# 107 · AGENTS.md "Review gate" section: agents propose, never edit the roster

**Why:** agents follow AGENTS.md, so the rule and the commands must be there.

Part of: 80. Depends on: 90, 95, 96, 103.

## Acceptance
- [ ] A `## Review gate` section (15 lines or fewer) says: never edit `data/ghosts.json`; stage changes in `data/proposals/` with `python3 scripts/proposals.py new`; check with `python3 scripts/proposals.py --check`; run `python3 scripts/gate.py origin/main...HEAD` before opening a PR; the owner decides on `/review/`; only `scripts/apply_decisions.py` writes the roster.
- [ ] The "Navigating" line "edit `data/ghosts.json` and run …" is reworded so that nothing tells agents to edit the roster. `scripts/tests/test_agents_md.py` still passes.

## Test
- File: `scripts/tests/test_review_gate_docs.py`
- Run: `python3 -m unittest scripts/tests/test_review_gate_docs.py -k test_107`
- Fails today: AGENTS.md has no "Review gate" section and still says to edit `data/ghosts.json`.

## Out of scope
- CONTRIBUTING/PUBLISHING (108), DOSSIER-GUIDE (109).

**Labels:** review-gate, docs

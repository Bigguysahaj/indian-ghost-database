# 109 · DOSSIER-GUIDE proposes claims and new ghosts instead of editing the roster

**Why:** PR #22's guide tells agents to write claims into, and copy candidates into, `data/ghosts.json`.

Part of: 80. Depends on: **PR #22 merged**, plus 106 and 107.

## Acceptance
- [ ] `docs/research/DOSSIER-GUIDE.md` no longer tells the reader to edit, copy or write into `data/ghosts.json`.
- [ ] Findings become `claim_change` proposals, and "Promoting a candidate" becomes editing the `new_ghost` proposal in `data/proposals/`, both via `python3 scripts/proposals.py new`. The "Delete the candidate from `data/candidates.json`" step is removed.

## Test
- File: `scripts/tests/test_review_gate_docs.py`
- Run: `python3 -m unittest scripts/tests/test_review_gate_docs.py -k test_109`
- Fails today: on `main` the guide does not exist. On PR #22 it says to copy into `data/ghosts.json`.

## Out of scope
- ROADMAP.md wording.
- Issues 51-60, 69 and 70.

**Labels:** review-gate, docs

# 108 · CONTRIBUTING.md and PUBLISHING.md point to proposals

**Why:** both still tell people to edit `data/ghosts.json` directly, which the gate now rejects.

Part of: 80. Depends on: 107.

## Acceptance
- [ ] Neither file tells the reader to edit `data/ghosts.json`. Each says to stage changes in `data/proposals/` (`python3 scripts/proposals.py new`) and that the owner approves them on `/review/`.

## Test
- File: `scripts/tests/test_review_gate_docs.py`
- Run: `python3 -m unittest scripts/tests/test_review_gate_docs.py -k test_108`
- Fails today: both files say "Edit `data/ghosts.json`".

## Out of scope
- README.md (it only describes the file as the catalogue).

**Labels:** review-gate, docs

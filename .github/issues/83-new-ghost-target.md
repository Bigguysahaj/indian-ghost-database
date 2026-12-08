# 83 · `new_ghost` must use a free, valid id

**Why:** two proposals for the same new ghost, or one that reuses an official id, would collide when applied.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] For an open `new_ghost`, `--check` fails if `target` is not a slug (`^[a-z0-9]+(-[a-z0-9]+)*$`), is already in `data/ghosts.json`, or differs from `proposed.id`.
- [ ] It also fails if two open `new_ghost` proposals share a `target`. The message names the target.
- [ ] An `applied` `new_ghost` whose target is now official is fine.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_83`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Name or alias near-duplicates (fuzzy matching).

**Labels:** review-gate

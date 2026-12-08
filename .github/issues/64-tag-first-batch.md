# 64 · Tag the first 20 dossier-complete ghosts

**Why:** phase 2 (part of 62). Gives search and filter real data to test against.

Depends on: 63, and the batch issues from 51 on.

## Acceptance
- [ ] 20 ghosts with complete dossiers have `extensions.tags` covering at least `type`, `region`, `habitat` and `behaviour` where the claims support them.
- [ ] Every tag cites the claim it came from. No tag is added for a claim that is `unknown`.

## Files
`data/ghosts.json`.

## Test
The taxonomy validator from issue 63, plus `python3 scripts/catalogue.py --check`.

## Out of scope
New lore; changes to the taxonomy itself (open a separate issue).

**Labels:** dossier, v2

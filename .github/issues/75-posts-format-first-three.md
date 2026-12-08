# 75 · Post format and the first three sourced posts

**Why:** phase 5 (part of 74).

## Acceptance
- [ ] `docs/posts/_template.md` has front matter (`title`, `ghost_ids`, `source_ids`, `date`), a body in which every claim links to its catalogue entry and source, and a 5–8 post X-thread section.
- [ ] Three posts drawn from the best-sourced hooks, e.g. "Konkan's fifteen ghosts" (`jackson-enthoven-konkan-1915`), "The spectral Raja of Bundi" (`crooke-prfl-1896`) and "Ghost-lights: Chirbatti and Aleya".
- [ ] A validator checks that `ghost_ids` and `source_ids` resolve.

## Files
`docs/posts/`, `scripts/tests/test_posts.py`.

## Test
`python3 -m unittest scripts/tests/test_posts.py`

## Out of scope
Publishing to X (Sahaj posts himself).

**Labels:** research, good-first-agent

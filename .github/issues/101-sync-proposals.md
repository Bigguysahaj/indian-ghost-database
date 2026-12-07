# 101 · `sync_site.py` publishes open proposals to `site/public/data/proposals.json`

**Why:** the static site cannot list a folder, so `/review/` needs one file.

Part of: 80. Depends on: 81.

## Acceptance
- [ ] `scripts/sync_site.py` also writes `site/public/data/proposals.json` = `{"proposals": [open proposals sorted by id]}` (2-space JSON, `ensure_ascii=False`, trailing newline). A missing folder means an empty list.
- [ ] The regenerated file is committed and in sync.

## Test
- File: `scripts/tests/test_sync_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_sync_proposals.py`
- Fails today: `sync_site.py` does not write `proposals.json`.

## Out of scope
- Archived proposals on the site.
- The validate.yml `site/` diff check (it will cover this file once CI runs).

**Labels:** review-gate

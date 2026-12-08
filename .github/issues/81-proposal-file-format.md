# 81 · Proposal file format and `scripts/proposals.py --check`

**Why:** agents need one place to stage changes, and a check that rejects a malformed proposal before anyone reads it.

Part of: 80. Depends on: none.

## Acceptance
- [ ] New stdlib-only `scripts/proposals.py`. `python3 scripts/proposals.py --check` loads every `data/proposals/*.json` and exits 0 when all are valid. A missing or empty folder is valid.
- [ ] It rejects (exit 1, one line naming the proposal id or file name, no traceback): invalid JSON, an `id` that differs from the file name stem, a missing required key, an unknown top-level key, `kind` not in the registry (`claim_change`, `new_ghost`), `status` not `open`/`applied`/`rejected`, `proposed_on` not `YYYY-MM-DD`, `base` not `sha256:<64 hex>`, `source_ids` not a list, and `proposed_by` not a non-empty string.
- [ ] Kinds are a dict registry in `proposals.py` (kind → validator, applier), so later kinds add one entry.
- [ ] New `data/proposals/README.md` documents every key (see the format in 80), with one example. The check ignores this file.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_81`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Target, source and content rules (82-88).
- Wiring into `catalogue.py` (89).

**Labels:** review-gate

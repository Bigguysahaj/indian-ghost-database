# 90 · `proposals.py new DRAFT` stamps id, base, status and date

**Why:** working out a sha256 base hash and a unique id by hand is error-prone. The tool should do it.

Part of: 80. Depends on: 81-87.

## Acceptance
- [ ] `python3 scripts/proposals.py new DRAFT.json` reads a draft holding `kind`, `target`, `field`, `proposed`, `source_ids`, `proposed_by` (and optionally `note`). It adds `id` (`<today>-<target>-<field or new>`, then `-2`, `-3` and so on if taken), `proposed_on` (today), `base` (current official value) and `status: "open"`.
- [ ] It validates the result with the same rules as `--check` and writes `data/proposals/<id>.json` (2-space JSON, trailing newline). It never overwrites a file.
- [ ] An invalid draft exits 1 with a message naming the target, and writes nothing.

## Test
- File: `scripts/tests/test_proposals.py`
- Run: `python3 -m unittest scripts/tests/test_proposals.py -k test_90`
- Fails today: `scripts/proposals.py` does not exist.

## Out of scope
- Interactive prompts.
- Editing existing proposals.

**Labels:** review-gate

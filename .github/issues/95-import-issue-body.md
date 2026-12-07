# 95 · `apply_decisions.py --from-issue-body FILE --issue N` imports the owner's decisions

**Why:** the owner approves on the website, which opens a GitHub issue. An agent turns that issue into `data/decisions.json` entries without retyping.

Part of: 80. Depends on: 91.

## Acceptance
- [ ] Reads FILE and finds the first fenced ` ```json ` block (CRLF line endings are fine). The block holds `{"decisions": [{proposal_id, decision, note, decided_on}]}`.
- [ ] Each entry is appended to `data/decisions.json` with `review_issue: N`. Entries for proposals that already have a decision are skipped, so importing twice adds nothing. The script then applies the decisions as usual.
- [ ] No block, or an unknown `proposal_id`: exit 1 with a message saying which, and nothing is written.

## Test
- File: `scripts/tests/test_apply_decisions.py`
- Run: `python3 -m unittest scripts/tests/test_apply_decisions.py -k test_95`
- Fails today: `scripts/apply_decisions.py` does not exist.

## Out of scope
- Fetching the issue from GitHub (the agent saves the body to a file, e.g. with `gh api`).
- Checking the issue author (follow-up in 80).

**Labels:** review-gate

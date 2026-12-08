# 104 · `review.js` `issueUrl()` builds a prefilled GitHub issue link

**Why:** the owner sends decisions with one click and no git, as a GitHub issue that an agent can import.

Part of: 80. Depends on: 102.

## Acceptance
- [ ] `issueUrl(decisions)` returns `https://github.com/Bigguysahaj/indian-ghost-database/issues/new?title=…&body=…`. The title starts with "Review decisions" and includes the count.
- [ ] The body holds one fenced ` ```json ` block with exactly `{"decisions": [...]}` (the format in 80), plus a line telling the agent to run `python3 scripts/apply_decisions.py --from-issue-body FILE --issue N`.
- [ ] An empty list returns `null`.

## Test
- File: `site/src/lib/review.test.js`
- Run: `node --test --test-name-pattern="^104 " site/src/lib/review.test.js`
- Fails today: `site/src/lib/review.js` does not exist.

## Out of scope
- Labels or assignees in the URL.
- URL-length handling for hundreds of decisions.

**Labels:** review-gate, site

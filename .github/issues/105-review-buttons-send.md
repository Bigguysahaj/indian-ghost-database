# 105 · `/review/` Approve/Reject buttons and a "Send decisions" link

**Why:** the owner records a verdict per proposal on the page and sends them all at once.

Part of: 80. Depends on: 103, 104.

## Acceptance
- [ ] Each `.proposal` has `button.approve` and `button.reject`. Clicking one sets `aria-pressed="true"` on it and `"false"` on the other, so there is one choice per proposal.
- [ ] `a#send` has `aria-disabled="true"` and no usable link until something is chosen. After that, its `href` is `issueUrl()` of the choices in page order, as `{proposal_id, decision, note: "", decided_on: today}`.
- [ ] A screenshot goes in the PR body.

## Test
- File: `site/src/lib/review-page.test.js`
- Run: `node --test --test-name-pattern="^105 " site/src/lib/review-page.test.js`
- Fails today: there is no `/review/` page.

## Out of scope
- Per-decision notes.
- Saving choices across reloads.

**Labels:** review-gate, site

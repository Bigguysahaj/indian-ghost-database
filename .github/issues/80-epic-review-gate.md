# 80 · Review gate: nothing reaches the official roster without the owner's approval (tracking)

**Why:** the owner cannot review PRs. Agents may add research freely, but `data/ghosts.json` (and so the site) changes only after the owner approves, ideally from the website.

The gate is a poka-yoke (mistake-proofing): wrong moves are hard to make, and the checks catch them early.

## Acceptance
- [ ] Every child issue below is closed, in order. Each one is a single PR.
- [ ] The 84 current ghosts stay official and unchanged.
- [ ] Agents write only to `data/proposals/`. Only `scripts/apply_decisions.py` writes `data/ghosts.json`.
- [ ] `python3 scripts/gate.py origin/main...HEAD` fails on any roster change that an owner decision does not explain.

## Shared formats (every child issue uses these)

**Proposal:** `data/proposals/<id>.json`, one file per proposal. The file name stem equals `id`.
```json
{
  "id": "2026-12-07-aacheri-habitat",
  "kind": "claim_change",
  "target": "aacheri",
  "field": "habitat",
  "proposed": {"value": "…", "source_ids": ["wiki-acheri"], "status": "provisional", "note": "…"},
  "source_ids": ["wiki-acheri"],
  "proposed_by": "agent or person",
  "proposed_on": "2026-12-07",
  "base": "sha256:<64 hex>",
  "status": "open",
  "note": null
}
```
- `kind`: `claim_change` (`proposed` is one claim object and `field` is one of the 14 claim names) or `new_ghost` (`proposed` is a full entry in the `data/entry-template.json` shape, `proposed.id == target`, and `field` is `null`). Kinds live in one registry in `scripts/proposals.py`, so later record kinds (images, posts, places, kits) add one entry each: a validator and an applier.
- `status`: `open`, then `applied` or `rejected`. Archived proposals stay in place. Only `status` changes.
- `note` is optional. Every other key is required, and unknown keys are rejected.
- `base` is the hash of the target's current official value: `ghost.claims[field]` for `claim_change`, and `null` for `new_ghost`:
  `'sha256:' + sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':')).encode('utf-8')).hexdigest()`
- New ids are `<proposed_on>-<target>-<field or "new">`, plus `-2`, `-3` and so on if the id is taken.

**Decisions:** `data/decisions.json` = `{"decisions": [...]}`. The list is append-only. Each entry is
`{"proposal_id", "decision": "approve"|"reject", "note": "", "decided_on": "YYYY-MM-DD", "review_issue": <int>}`.

**Review issue body** (built by `/review/`, read by `apply_decisions.py --from-issue-body`): free text with one fenced block
````
```json
{"decisions": [{"proposal_id": "…", "decision": "approve", "note": "", "decided_on": "2026-12-07"}]}
```
````
`review_issue` is not in the body. The importer adds it from `--issue N`.

## Child issues (in order)
Validator, `scripts/proposals.py`:
- [ ] 81 · Proposal file format and `proposals.py --check` (`python3 -m unittest scripts/tests/test_proposals.py -k test_81`)
- [ ] 82 · `claim_change` must target an official ghost and a known claim (`… -k test_82`)
- [ ] 83 · `new_ghost` must use a free, valid id (`… -k test_83`)
- [ ] 84 · An open proposal must keep `data/ghosts.json` valid when applied (`… -k test_84`)
- [ ] 85 · Every proposal cites at least one known source (`… -k test_85`)
- [ ] 86 · Abilities, weaknesses and triggers must be `creative_interpretation` (`… -k test_86`)
- [ ] 87 · `--check` lists stale proposals without failing (`… -k test_87`)
- [ ] 88 · `data/decisions.json` format check (`… -k test_88`)
- [ ] 89 · `catalogue.py --check` also runs the proposal check (`… -k test_89`)
- [ ] 90 · `proposals.py new DRAFT` stamps id, base, status and date (`… -k test_90`)

Writer, `scripts/apply_decisions.py`:
- [ ] 91 · Apply approved proposals to `data/ghosts.json`, once (`python3 -m unittest scripts/tests/test_apply_decisions.py -k test_91`)
- [ ] 92 · Archive rejected proposals (`… -k test_92`)
- [ ] 93 · Refuse stale proposals, all or nothing (`… -k test_93`)
- [ ] 94 · Regenerate the catalogue and site copy after applying (`… -k test_94`)
- [ ] 95 · `--from-issue-body FILE --issue N` imports the owner's decisions (`… -k test_95`)

Gate, `scripts/gate.py RANGE` (local only for now):
- [ ] 96 · Fail on unexplained `data/ghosts.json` changes (`python3 -m unittest scripts/tests/test_gate.py -k test_96`)
- [ ] 97 · Pass when the change replays exactly the approved proposals (`… -k test_97`)
- [ ] 98 · `data/decisions.json` is append-only (`… -k test_98`)
- [ ] 99 · Only proposals that were open and unchanged on the base can be approved (`… -k test_99`)
- [ ] 100 · A proposal leaves `open` only through a decision (`… -k test_100`)

Review page `/review/`:
- [ ] 101 · `sync_site.py` publishes open proposals (`python3 -m unittest scripts/tests/test_sync_proposals.py`)
- [ ] 102 · `review.js` `rowsFor()` (`node --test --test-name-pattern="^102 " site/src/lib/review.test.js`)
- [ ] 103 · Read-only `/review/` list (`node --test --test-name-pattern="^103 " site/src/lib/review-page.test.js`)
- [ ] 104 · `review.js` `issueUrl()` (`node --test --test-name-pattern="^104 " site/src/lib/review.test.js`)
- [ ] 105 · Approve/Reject buttons and the "Send decisions" link (`node --test --test-name-pattern="^105 " site/src/lib/review-page.test.js`)

Migration and docs:
- [ ] 106 · PR #22 candidates become `new_ghost` proposals (`python3 -m unittest scripts/tests/test_candidate_migration.py`). **Depends on: PR #22 merged.**
- [ ] 107 · AGENTS.md "Review gate" section (`python3 -m unittest scripts/tests/test_review_gate_docs.py -k test_107`)
- [ ] 108 · CONTRIBUTING.md and PUBLISHING.md point to proposals (`… -k test_108`)
- [ ] 109 · DOSSIER-GUIDE proposes instead of editing (`… -k test_109`). **Depends on: PR #22 merged.**

Shared test helper: `scripts/tests/review_gate_sandbox.py`. It is not a test. It copies the repo into a temp dir so that scripts run as black boxes.

## Notes
- Until 96-100 land, nothing enforces the gate. Land 81-100 before 106, so the 20 candidates arrive as proposals rather than as edits.
- After 107, PR #22's phase-1 dossier batches (51-60) and promotions (69, 70) must produce proposals, not edit `data/ghosts.json`. Those issue texts are not changed here.
- Until 68 (v2 placeholder art) lands, the owner should not approve a `new_ghost`, because `/v2/` would show a broken image.

## Follow-ups (not in this epic)
- **CI (on hold until the GitHub billing is fixed):** run `gate.py origin/${{ github.base_ref }}...HEAD`, `proposals.py --check` and the new tests in `.github/workflows/validate.yml`.
- **Verify the review issue's author** is the owner (needs CI and the GitHub API). Until then, a decision's `review_issue` is trusted. 99 limits the damage: an agent cannot propose and approve in the same range.
- Per-decision notes on `/review/`, an "approve all for this ghost" control, and showing stale proposals as stale on the page.
- New proposal kinds for images, posts, places and kits (one registry entry each).
- `research_docs.py` (PR #22) could list `new_ghost` proposals instead of `data/candidates.json`.

**Labels:** epic, review-gate

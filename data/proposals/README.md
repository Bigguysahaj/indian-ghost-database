# Proposals

Agents and contributors never edit `data/ghosts.json` directly. They add a proposal here: one JSON file per change, named `<id>.json`. A proposal reaches the official roster only after the owner approves it (see issue 80, the review gate).

## Making a proposal

1. Write a draft JSON with `kind`, `target`, `field`, `proposed`, `source_ids` and `proposed_by` (and optionally `note`).
2. Run `python3 scripts/proposals.py new DRAFT.json`. It fills in `id`, `base`, `status` and `proposed_on`, checks the proposal, and writes it here. It never overwrites an existing file.
3. Check everything with `python3 scripts/proposals.py --check` (`catalogue.py --check` runs it too). Stale proposals, whose target changed since they were made, are listed but do not fail the check.

The checker rejects a proposal that targets an unknown ghost or claim, adds a ghost id that is already official, cites no source or an unknown one, would make `data/ghosts.json` invalid, or has abilities, weaknesses or triggers not marked `basis: "creative_interpretation"`.

The owner's decisions live in `data/decisions.json` (`{"decisions": [...]}`, append-only). Each entry has `proposal_id`, `decision` (`approve` or `reject`), `note`, `decided_on` and `review_issue`.

## Keys

| Key | Meaning |
| --- | --- |
| `id` | Same as the file name without `.json`: `<proposed_on>-<target>-<field or "new">`, plus `-2`, `-3` if taken. |
| `kind` | `claim_change` (change one claim of an official ghost) or `new_ghost` (add a ghost). |
| `target` | The ghost id the proposal is about. |
| `field` | For `claim_change`, one claim name such as `habitat`. For `new_ghost`, `null`. |
| `proposed` | For `claim_change`, the full claim object (`value`, `source_ids`, `status`, `note`). For `new_ghost`, a full entry shaped like `data/entry-template.json`. |
| `source_ids` | Known source ids backing the proposal (from `data/references.json` or `research/evidence.json`). |
| `proposed_by` | Who proposed it: an agent or person name. |
| `proposed_on` | Date, `YYYY-MM-DD`. |
| `base` | Hash of the target's official value when the proposal was made, so stale proposals can be spotted: `sha256:` + sha256 of the canonical JSON (`sort_keys`, `ensure_ascii=False`, separators `,` and `:`) of `claims[field]`, or of `null` for `new_ghost`. |
| `status` | `open`, then `applied` or `rejected`. Only the owner's decisions change it. |
| `note` | Optional free text. |

Any other key is rejected.

## Example

```json
{
  "id": "2026-12-07-aacheri-habitat",
  "kind": "claim_change",
  "target": "aacheri",
  "field": "habitat",
  "proposed": {"value": "Hill tops and lonely ridges.", "source_ids": ["wiki-acheri"], "status": "provisional", "note": "Reported tradition."},
  "source_ids": ["wiki-acheri"],
  "proposed_by": "research-agent",
  "proposed_on": "2026-12-07",
  "base": "sha256:<64 hex characters>",
  "status": "open",
  "note": null
}
```

## Applying decisions

Only `python3 scripts/apply_decisions.py` writes `data/ghosts.json`. It applies approved open proposals (their `status` becomes `applied`), archives rejected ones (`rejected`), then regenerates the catalogue, the site copy and the research docs. Running it twice changes nothing. If any approved proposal is stale, or the result would be invalid, nothing is written.

To import the owner's decisions from a review issue, save the issue body to a file and run:

```sh
gh api repos/Bigguysahaj/indian-ghost-database/issues/N --jq .body > body.md
python3 scripts/apply_decisions.py --from-issue-body body.md --issue N
```

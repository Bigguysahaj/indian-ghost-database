# Proposals

Agents and contributors never edit `data/ghosts.json` directly. They add a proposal here: one JSON file per change, named `<id>.json`. A proposal reaches the official roster only after the owner approves it (see issue 80, the review gate).

Check every proposal with `python3 scripts/proposals.py --check`.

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

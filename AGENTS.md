# Agent workflow

Keep issues tiny: one behaviour change, one PR, ideally under ~50 changed lines. If an issue needs "and", split it.

A behaviour is something a visitor or data user can observe. Start a feature with the thinnest version that works end to end; a helper ships in the first PR that uses it.

## Milestone first: no issue without an end goal
Before any issue or PR, there must be a milestone with three parts, agreed with Sahaj:
- **Goal:** the end state in one sentence, plus a "done when" check that anyone can verify (as in `docs/ROADMAP.md`).
- **Blueprint:** the plan to get there, meaning the ordered list of issues, what each one delivers, and mock-ups or screenshots for anything visual. Sahaj approves the blueprint (and any visual) before code is written or pushed.
- **Milestone:** a GitHub milestone named after the goal. Every issue and PR for the goal belongs to it.

Then drive it to completion. Work through the blueprint in order, keep the milestone's checklist current, and don't start unrelated work while it's open. It closes only when the "done when" check passes. If the plan changes, update the blueprint first and say so. One-off fixes with no milestone are the exception: name the milestone they serve, or ask.

## Flow
0. **Check the milestone.** Confirm which milestone and blueprint step this work belongs to. If there isn't one, write the goal and blueprint first and get it approved.
1. **Issues → subagent, always.** Never write issues yourself. Spawn the `issue-writer` agent (runs on Opus 5.5) with the goal; it returns one or more small issues, each with a test.
2. **Tests first.** Each issue ships with a test (or a runnable check) that fails before the work and passes after. Use `node --test` for `site/src/lib`, and the validators in `scripts/` for data/schema.
3. **Resolve it yourself.** Implement the issue in the main session; no further subagents needed.
4. **Review against the test.** Run the issue's test, then re-read your diff against the issue's acceptance criteria. Say plainly if anything fails or was skipped.
5. **Show visuals before pushing, then on PRs.** For any UI, layout or visual change, show Sahaj screenshots and wait for an OK before you push. Then put the same images in the PR body (or a PR comment). Add them whenever a visual would make the review easier.
6. **Close the loop.** After each PR, tick its blueprint step and name the next one. When the last step lands, run the milestone's "done when" check and report the result.

## Issue format
Milestone · Title · Why (1 line) · Acceptance (checklist) · Test (file + command) · Out of scope.

## Navigating for game design
- Start at `data/index.json` to list or filter ghosts (id, name, aliases, status, classification, location, `research_file`).
- Open `research/ghosts/<id>.md` (the `research_file` path) for behaviours, abilities, weaknesses and triggers.
- Fall back to `data/ghosts.json` for full claims and `research/evidence.json` for source limitations.
- Abilities, weaknesses, triggers and `game_design_notes` are `creative_interpretation`, never sourced lore.
- After any edit run `python3 scripts/catalogue.py --check`.
- Never hand-edit `GHOSTS.md`, `ghosts/*.md` or `data/index.json`; edit `data/ghosts.json` and run `python3 scripts/catalogue.py`.

## Research sources and roadmap
- Plan: `docs/ROADMAP.md`. Phase 1 (dossiers) comes first.
- How to fill a dossier and cite it: `docs/research/DOSSIER-GUIDE.md`.
- Per-ghost reading list: `docs/research/SOURCE-MAP.md`. Full bibliography: `docs/research/SOURCES.md`. Both are generated from `data/references.json` by `python3 scripts/research_docs.py`.
- Proposed new ghosts live in `data/candidates.json` (not loaded by the site) until promoted.
- After editing `data/references.json`, `data/candidates.json` or `research/evidence.json`, run `python3 scripts/research_docs.py --check` as well as `catalogue.py --check`.


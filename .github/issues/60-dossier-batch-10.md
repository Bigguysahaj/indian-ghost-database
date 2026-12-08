# 60 · Dossiers batch 10: Unplaced II (Banerjee chapter first) (7 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Kichin** (`kichin`, Banerjee p. 130): none mapped — Banerjee chapter + `claus-south-asian-folklore-2003`
- [ ] **Munchowa** (`munchowa`, Banerjee p. 154): none mapped — Banerjee chapter + `claus-south-asian-folklore-2003`
- [ ] **Prapti** (`prapti`, Banerjee p. 184): none mapped — Banerjee chapter + `claus-south-asian-folklore-2003`
- [ ] **Supurus** (`supurus`, Banerjee p. 233): none mapped — Banerjee chapter + `claus-south-asian-folklore-2003`
- [ ] **Tola** (`tola`, Banerjee p. 236): none mapped — Banerjee chapter + `claus-south-asian-folklore-2003`
- [ ] **Ulkamukhi** (`ulkamukhi`, Banerjee p. 240): none mapped — Banerjee chapter + `claus-south-asian-folklore-2003`
- [ ] **Yugini** (`yugini`, Banerjee p. 252): `crooke-prfl-1896`; `white-kiss-yogini-2003`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.
- No regional source is mapped. Step 1 is the Banerjee print chapter (needs someone with the book; see issue 61). Then `claus-south-asian-folklore-2003` and a fresh source search. Leaving claims `unknown` is an acceptable outcome.

## Acceptance (per ghost; one PR per ghost or for the whole batch)
- [ ] `research/ghosts/<id>.md` exists with `Sources`, `Region`, `Behaviours`, `Abilities`, `Weaknesses`, `Triggers` (format: `research/ghosts/aacheri.md`).
- [ ] `data/ghosts.json` claims are filled or explicitly left `unknown`. Each populated claim cites a source id, with a page or section in `note`.
- [ ] At least one claim per ghost cites a `data/references.json` source (not web-only), or `research_questions` explains why none was found.
- [ ] `covers` entries in `data/references.json` are updated: `likely` becomes `text_confirmed` with a locator, or is removed. New sources are added with `covers`.
- [ ] Each ghost's id is added as a test in `scripts/tests/test_dossiers.py`.
- [ ] `research_status` stays `initial_notes`.

## Files
`data/ghosts.json`, `research/ghosts/<id>.md`, `data/references.json`, `research/evidence.json`, `scripts/tests/test_dossiers.py`, plus regenerated `ghosts/*.md`, `GHOSTS.md`, `data/index.json`, `docs/research/*.md` and `site/public/data/*`.

## Test
```
python3 scripts/catalogue.py && python3 scripts/research_docs.py && python3 scripts/sync_site.py
python3 scripts/catalogue.py --check && python3 scripts/research_docs.py --check
python3 -m unittest discover -s scripts/tests
```

## Out of scope
Tags (phase 2), images, game statistics, and setting `reviewed`.

**Labels:** research, dossier

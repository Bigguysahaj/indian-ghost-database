# 53 · Dossiers batch 3: Bengal I (9 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Bagowa Bhoot** (`bagowa-bhoot`, Banerjee p. 17): `jalais-2010`
- [ ] **Besho Bhoot** (`besho-bhoot`, Banerjee p. 27): `day-1883`; `sen-folk-literature-1920`
- [ ] **Mechho Bhoot** (`mechho-bhoot`, Banerjee p. 149): `day-1883`; `sen-folk-literature-1920`
- [ ] **Mamdo** (`mamdo`, Banerjee p. 139): `crooke-prfl-1896`; `sen-eastern-bengal-ballads`; `sen-folk-literature-1920`
- [ ] **Jhapri** (`jhapri`, Banerjee p. 110): `sen-folk-literature-1920`
- [ ] **Galasi** (`galasi`, Banerjee p. 86): `sen-folk-literature-1920`
- [ ] **Barul** (`barul`, Banerjee p. 20): `sen-folk-literature-1920`
- [ ] **Kanipishachi** (`kanipishachi`, Banerjee p. 125): `sen-folk-literature-1920`
- [ ] **Potachunni** (`potachunni`, Banerjee p. 181): `sen-folk-literature-1920`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.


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

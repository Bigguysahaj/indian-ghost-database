# 54 · Dossiers batch 4: Bengal II and the East (9 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Ateswar** (`ateswar`, Banerjee p. 14): `sen-folk-literature-1920`
- [ ] **Chanda** (`chanda`, Banerjee p. 36): `sen-folk-literature-1920`
- [ ] **Munish** (`munish`, Banerjee p. 159): `sen-folk-literature-1920`
- [ ] **Kanavulo** (`kanavulo`, Banerjee p. 121): `bompas-santal-1909`
- [ ] **Kalpurush** (`kalpurush`, Banerjee p. 119): `sen-folk-literature-1920`
- [ ] **Sheekol Buri** (`sheekol-buri`, Banerjee p. 224): `sen-folk-literature-1920`
- [ ] **Ekthengo** (`ekthengo`, Banerjee p. 81): `sen-folk-literature-1920`
- [ ] **Damori** (`damori`, Banerjee p. 69): `goswami-assam`; `rajkhowa-1905`; `risley-1891`
- [ ] **Puwali** (`puwali`, Banerjee p. 196): `goswami-assam`; `rajkhowa-1905`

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

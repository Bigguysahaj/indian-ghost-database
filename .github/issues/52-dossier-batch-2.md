# 52 · Dossiers batch 2: Konkan, Maharashtra, Gujarat and Central India (8 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Munjya** (`munjya`, Banerjee p. 161): `jackson-enthoven-konkan-1915` (pp. 54-55, list of the principal malignant spirits of the Konkan, no. 5 "Munja"); `abbott-1932`; `enthoven-folklore-bombay-1924`; `memane-bhutaval-2026`; `sheorey-maharashtra-1960`
- [ ] **Zoting** (`zoting`, Banerjee p. 254): `jackson-enthoven-konkan-1915` (p. 55, no. 9 "Zoting"); `abbott-1932`; `enthoven-folklore-bombay-1924`
- [ ] **Chetkin** (`chetkin`, Banerjee p. 42): `jackson-enthoven-konkan-1915` (p. 55, no. 8 "Chetak" (also "Chetaks and Chetakins") - check that Chetak = Chetkin); `abbott-1932`; `memane-bhutaval-2026`; `sheorey-maharashtra-1960`
- [ ] **Samandha** (`samandha`, Banerjee p. 215): `jackson-enthoven-konkan-1915` (p. 55, no. 3 "Sambandha" - spirit of one who dies without an heir); `abbott-1932`
- [ ] **Viran** (`viran`, Banerjee p. 249): `crooke-prfl-1896`; `jackson-enthoven-konkan-1915`; `kothari-epics-rajasthan`; `sontheimer-pastoral-1989`
- [ ] **Chirbatti** (`chirbatti`, Banerjee p. 46): `enthoven-folklore-bombay-1924`
- [ ] **Reech** (`reech`, Banerjee p. 205): `elwin-myths-middle-india-1949`; `russell-hiralal-1916`
- [ ] **Chordewa** (`chordewa`, Banerjee p. 53): `crooke-prfl-1896` (Vol I ch. V "Birth Fiends", p. 264 ("Chordevan" of the Oraons; cites Dalton 251)); `dalton-1872` (cited); `roy-oraons-1915`; `russell-hiralal-1916`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.
- Identity checks: Chetak (Folklore Notes) vs Chetkin; Vir vs Viran. The catalogue places Chordewa in Maharashtra, but Crooke and Dalton place the "Chordevan" among the Oraons of Chota Nagpur. Record that as a `disputed` location or a variant.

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

**Labels:** research, dossier, good-first-agent

# 55 · Dossiers batch 5: Bihar, Jharkhand, Odisha and Punjab (8 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Gutiya Deo** (`gutiya-deo`, Banerjee p. 96): `grierson-bihar-1885`
- [ ] **Pandabba** (`pandabba`, Banerjee p. 172): `grierson-bihar-1885`
- [ ] **Pyachapechi** (`pyachapechi`, Banerjee p. 199): `grierson-bihar-1885`
- [ ] **Dayani** (`dayani`, Banerjee p. 71): `bodding-santal-folk-tales`; `bompas-santal-1909`; `das-mahapatra-orissa-1979`; `elwin-tribal-myths-orissa-1954`; `gurdon-khasis-1907`
- [ ] **Daag** (`daag`, Banerjee p. 60): `elwin-myths-middle-india-1949`
- [ ] **Drakshi** (`drakshi`, Banerjee p. 75): `elwin-myths-middle-india-1949`
- [ ] **Dakan Sakan** (`dakan-sakan`, Banerjee p. 63): `bedi-punjab-1971`; `crooke-prfl-1896`; `jackson-enthoven-konkan-1915`; `pnq-1883`; `rose-glossary-1911`
- [ ] **Shayeed** (`shayeed`, Banerjee p. 221): `bedi-punjab-1971`; `crooke-prfl-1896`; `herklots-qanun-1921`; `kothari-epics-rajasthan`; `oman-1908`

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

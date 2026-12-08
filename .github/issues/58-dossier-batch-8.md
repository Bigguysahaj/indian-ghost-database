# 58 · Dossiers batch 8: Islamic, Persianate and comparative beings (7 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Jinn** (`jinn`, Banerjee p. 117): `crooke-prfl-1896` (Vol I ch. V, section "The Pari and Jinn", p. 265 ff.); `herklots-qanun-1921` (many jinn passages); `bedi-punjab-1971`; `hughes-dictionary-islam-1885`; `oman-1908`
- [ ] **Ifrit** (`ifrit`, Banerjee p. 108): `crooke-prfl-1896` (Vol I ch. V (Ifrit named among jinn classes)); `herklots-qanun-1921`; `hughes-dictionary-islam-1885`
- [ ] **Marid** (`marid`, Banerjee p. 143): `herklots-qanun-1921`; `hughes-dictionary-islam-1885`
- [ ] **Ghoul** (`ghoul`, Banerjee p. 94): `herklots-qanun-1921`; `hughes-dictionary-islam-1885`
- [ ] **Sila** (`sila`, Banerjee p. 227): `hughes-dictionary-islam-1885`
- [ ] **Pari** (`pari`, Banerjee p. 176): `crooke-prfl-1896` (Vol I ch. V, section "The Pari and Jinn", p. 265 ff.); `dracott-1906` ("The Anar Pari, or Pomegranate Fairy"); `bedi-punjab-1971`; `herklots-qanun-1921`; `hughes-dictionary-islam-1885`
- [ ] **Succubus** (`succubus`, Banerjee p. 231): `crooke-prfl-1896`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.
- Cite Qur'anic and South Asian Muslim practice sources for the South Asian forms. Succubus is a European comparison; its dossier may only document why it is on the list.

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

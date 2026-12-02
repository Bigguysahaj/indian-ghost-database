# 57 · Dossiers batch 7: Sanskrit, Puranic and tantric beings (9 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Preta** (`preta`, Banerjee p. 190): `crooke-prfl-1896` (Vol I ch. V, section "The Pret"); `garuda-purana-sbh`; `parry-death-banaras-1994`; `petavatthu-minayeff-1888`; `smith-self-possessed-2006`
- [ ] **Pishachas** (`pishachas`, Banerjee p. 179): `crooke-prfl-1896` (Vol I ch. V, section "The Pisacha"); `bloomfield-atharva-1897`; `ganguli-mahabharata`; `garuda-purana-sbh`; `knowles-kashmir-1888`
- [ ] **Rakshasa** (`rakshasa`, Banerjee p. 202): `bloomfield-atharva-1897`; `crooke-prfl-1896`; `ganguli-mahabharata`; `knowles-kashmir-1888`; `tawney-kathasaritsagara-1880`
- [ ] **Putana** (`putana`, Banerjee p. 193): `crooke-prfl-1896`
- [ ] **Vetala** (`vetala`, Banerjee p. 245): `jackson-enthoven-konkan-1915` (p. 54, no. 1 "Vetal", king of spirits); `burton-vikram-1870`; `crooke-prfl-1896`; `indian-antiquary`; `memane-bhutaval-2026`
- [ ] **Yaksha** (`yaksha`, Banerjee p. 250): `coomaraswamy-yaksas-1928`; `ganguli-mahabharata`; `stein-rajatarangini-1900`; `tawney-kathasaritsagara-1880`
- [ ] **Gandharva** (`gandharva`, Banerjee p. 90): `bloomfield-atharva-1897`; `coomaraswamy-yaksas-1928`; `crooke-prfl-1896`; `ganguli-mahabharata`; `tawney-kathasaritsagara-1880`
- [ ] **Dakini** (`dakini`, Banerjee p. 67): `crooke-prfl-1896` (Vol I (Dakini listed among demon classes; "harpy or Dakini")); `tawney-kathasaritsagara-1880`; `white-kiss-yogini-2003`
- [ ] **Sakini** (`sakini`, Banerjee p. 213): `crooke-prfl-1896` (Vol I (Sakini listed with Bhutas, Pretas, Pisachas)); `jackson-enthoven-konkan-1915` (p. 56, "Shakini is the ghost of an unmarried girl"); `white-kiss-yogini-2003`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.
- These are pan-Indian categories. Keep textual (Sanskrit/Pali) and folk senses apart, using `variants`. Do not reduce deities or celestial beings to hostile ghosts.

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

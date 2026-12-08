# 56 · Dossiers batch 6: South India (7 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Chedipe** (`chedipe`, Banerjee p. 39): `thurston-omens-1912` (Chedipe passage: sorceresses of the Godavari district who ride a tiger at night); `thurston-castes-1909`
- [ ] **Mohini** (`mohini`, Banerjee p. 152): `aithihyamala-sankunni`; `iyer-cochin-1909`; `thurston-castes-1909`; `thurston-omens-1912`; `whitehead-1921`
- [ ] **Muni Pei** (`muni-pei`, Banerjee p. 157): `tamil-lexicon`; `thurston-castes-1909`; `thurston-omens-1912`; `whitehead-1921`
- [ ] **Malandu** (`malandu`, Banerjee p. 137): `iyer-mysore-1928`; `thurston-omens-1912`; `whitehead-1921`
- [ ] **Kollivai Pisaasu** (`kollivai-pisaasu`, Banerjee p. 133): `tamil-lexicon`; `thurston-castes-1909`; `thurston-omens-1912`
- [ ] **Nali Ba** (`nali-ba`, Banerjee p. 163): `iyer-mysore-1928`
- [ ] **Brahmarakshasa** (`brahmarakshasa`, Banerjee p. 33): `jackson-enthoven-konkan-1915` (p. 54, Brahma Rakshasa in the Pipal tree (Kolhapur)); `kingscote-sastri-1890` (tale "The Brahmarakshas and the Hair"); `ganguli-mahabharata`; `indian-antiquary`; `smith-self-possessed-2006`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.
- Living traditions: Muni and Mohini may be worshipped. Use the Tamil Lexicon only for word-level claims (pey, kolli).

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

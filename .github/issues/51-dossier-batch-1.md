# 51 · Dossiers batch 1: North India and Himalaya (Crooke core) (9 ghosts)

**Why:** phase 1 (part of 50). Completes the dossiers for one region or source cluster, so the agent can reuse the same books.

## Ghosts and where to start
- [ ] **Aayeri** (`aayeri`, Banerjee p. 7): `atkinson-himalayan-gazetteer`; `crooke-prfl-1896`; `oakley-gairola-1935`
- [ ] **Runia** (`runia`, Banerjee p. 209): `crooke-prfl-1896` (Vol I ch. V "Hill Demons", p. 264 ("Runiya", demon of avalanche and landslip)); `atkinson-himalayan-gazetteer` (cited); `oakley-gairola-1935`
- [ ] **Masan** (`masan`, Banerjee p. 145): `crooke-prfl-1896` (Vol I ch. V, section "Masan"); `atkinson-himalayan-gazetteer`; `bedi-punjab-1971`; `crooke-tribes-nwp-1896`; `oakley-gairola-1935`
- [ ] **Khabish** (`khabish`, Banerjee p. 128): `crooke-prfl-1896` (Vol I ch. V (Khabish compared with Masan)); `atkinson-himalayan-gazetteer`; `oakley-gairola-1935`
- [ ] **Dund** (`dund`, Banerjee p. 77): `crooke-prfl-1896` (Vol I ch. V (the Dund, "truncated" headless ghost))
- [ ] **Skondhokata** (`skondhokata`, Banerjee p. 228): `crooke-prfl-1896` (Vol I ch. V (Dund described as a close relation of the Skandhakata)); `day-1883`; `rajkhowa-1905`
- [ ] **Gayal** (`gayal`, Banerjee p. 92): `crooke-prfl-1896` (Vol I ch. V "Bhuts in general" (Gayal, the sonless ghost)); `bedi-punjab-1971`; `parry-death-banaras-1994`; `pnq-1883`; `rose-glossary-1911`
- [ ] **Jilaiya** (`jilaiya`, Banerjee p. 113): `crooke-prfl-1896` (Vol I ch. V "Birth Fiends", p. 264 (cites Grierson, Bihar Peasant Life 408)); `grierson-bihar-1885` (cited)
- [ ] **Brahmadaitya** (`brahmadaitya`, Banerjee p. 29): `crooke-prfl-1896` (Vol I ch. IV (Brahm, the malignant Brahman ghost; Harshu Panre) - identity with Brahmadaitya needs review); `day-1883` (many Brahmadaitya passages (e.g. "The Story of the Brahmadaitya")); `crooke-tribes-nwp-1896`; `parry-death-banaras-1994`

Full source details: `docs/research/SOURCE-MAP.md` and `docs/research/SOURCES.md`.
- Identity checks: Aayeri vs Crooke's "Airi"; Brahmadaitya vs Crooke's "Brahm". Crooke describes Skandhakata alongside the Dund.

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

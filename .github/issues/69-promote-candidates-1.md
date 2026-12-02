# 69 · Add candidate ghosts to the catalogue, batch 1: Konkan and North India (all confirmed in a source)

**Why:** phase 3 (part of 65). Sahaj wants the newly found ghosts in the database. They wait in `data/candidates.json` (added by the research-sources PR (adds `data/references.json` sources, `docs/research/` and `docs/ROADMAP.md`)).

Depends on: 68 (placeholder art), so the site does not show broken images.

## Candidates
- [ ] **Girha** (`girha`, Konkan): confirmed_in_source; sources: `jackson-enthoven-konkan-1915`
- [ ] **Hadal** (`hadal`, Konkan; called Dakan around Kolhapur): confirmed_in_source; sources: `jackson-enthoven-konkan-1915`
- [ ] **Lavsat** (`lavsat`, Konkan): confirmed_in_source; sources: `jackson-enthoven-konkan-1915`
- [ ] **Jakhin** (`jakhin`, Konkan): confirmed_in_source; sources: `jackson-enthoven-konkan-1915`
- [ ] **Mhasoba** (`mhasoba`, Maharashtra and Konkan): confirmed_in_source; sources: `jackson-enthoven-konkan-1915`, `sontheimer-pastoral-1989`. Caution: Worshipped deity; present it as a ghost-lord in the belief, not as a monster.
- [ ] **Satvai** (`satvai`, Maharashtra and Gujarat; Chhathi in North India): confirmed_in_source; sources: `crooke-prfl-1896`, `jackson-enthoven-konkan-1915`. Caution: Crooke links the fear to neonatal tetanus. Keep folklore and medicine separate.
- [ ] **Hardaul Lala** (`hardaul`, Bundelkhand and the Gangetic plain): confirmed_in_source; sources: `crooke-prfl-1896`
- [ ] **The spectral Raja of Bundi** (`raja-of-bundi`, Saharanpur, western Uttar Pradesh): confirmed_in_source; sources: `crooke-prfl-1896`
- [ ] **Brahm** (`brahm`, Bihar, eastern Uttar Pradesh, Mithila): confirmed_in_source; sources: `crooke-prfl-1896`, `grierson-bihar-1885`
- [ ] **Dulha Deo** (`dulha-deo`, Gond and central-Indian communities): confirmed_in_source; sources: `russell-hiralal-1916`, `crooke-prfl-1896`, `elwin-myths-middle-india-1949`

## Acceptance (per ghost)
- [ ] Moved from `data/candidates.json` into `data/ghosts.json` using `data/entry-template.json`, with `seed_reference: null` and `research_status: "initial_notes"`.
- [ ] At least classification, location and behavior are filled with cited claims and page locators. The hook becomes `cool_fact` only if the source supports it.
- [ ] Overlapping catalogue ghosts are linked in `relationships` (see each candidate's `overlaps`).
- [ ] Candidates marked `secondary_only` or `needs_source_check` are promoted only after a book or journal source is found; otherwise leave them and comment.
- [ ] `/` and `/v2/` still render.

## Files
`data/ghosts.json`, `data/candidates.json`, `data/references.json`, `research/evidence.json`, regenerated outputs.

## Test
```
python3 scripts/catalogue.py && python3 scripts/research_docs.py && python3 scripts/sync_site.py
python3 scripts/catalogue.py --check && python3 scripts/research_docs.py --check
python3 -m unittest discover -s scripts/tests
```

## Out of scope
New artwork (phase 4).

**Labels:** research, dossier, v2

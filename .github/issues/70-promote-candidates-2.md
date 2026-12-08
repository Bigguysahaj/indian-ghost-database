# 70 · Add candidate ghosts to the catalogue, batch 2: Tulu Nadu, Bengal, Northeast, Kerala and Tamil Nadu

**Why:** phase 3 (part of 65). Sahaj wants the newly found ghosts in the database. They wait in `data/candidates.json` (added by the research-sources PR (adds `data/references.json` sources, `docs/research/` and `docs/ROADMAP.md`)).

Depends on: 68 (placeholder art), so the site does not show broken images.

## Candidates
- [ ] **Panjurli** (`panjurli`, Tulu Nadu (coastal Karnataka)): confirmed_in_source; sources: `burnell-tuluvas-1894`, `upadhyaya-bhuta-1984`, `suzuki-bhuta-daiva-2008`, `rai-paddana-1996`, `census-1971-bhuta-cult`. Caution: A living, worshipped tradition. Present it as a guardian spirit, not a monster.
- [ ] **Guliga** (`guliga`, Tulu Nadu and North Kerala): confirmed_in_source; sources: `upadhyaya-bhuta-1984`, `rai-paddana-1996`, `census-1971-bhuta-cult`. Caution: Living worship tradition; the same caution as Panjurli applies.
- [ ] **Dakshin Rai** (`dakshin-rai`, Sundarbans (West Bengal and Bangladesh)): confirmed_in_source; sources: `jalais-2010`, `arcadia-bonbibi-2020`
- [ ] **U Thlen** (`thlen`, Khasi Hills, Meghalaya): confirmed_in_source; sources: `gurdon-khasis-1907`. Caution: Accusations of keeping a thlen still cause real social harm. Tell the origin legend and handle the modern belief carefully.
- [ ] **Chhaleda** (`chhaleda`, Punjab): confirmed_in_source; sources: `bedi-punjab-1971`. Caution: Spellings vary; confirm the usual Punjabi form.
- [ ] **Angami tiger-men** (`tekhumiavi`, Nagaland): confirmed_in_source; sources: `hutton-angami-1921`
- [ ] **Kalliyankattu Neeli** (`kalliyankattu-neeli`, Southern Kerala): needs_source_check; sources: `aithihyamala-sankunni`. Caution: The hook is a well-known paraphrase, not yet checked against the text.
- [ ] **Odiyan** (`odiyan`, Palakkad, Kerala): secondary_only; sources: none yet. Caution: Tied to caste and landlord conflict involving Paraya and Pulaya communities. Do not frame a living community as monstrous. Needs an ethnographic source.
- [ ] **Sudalai Madan** (`sudalai-madan`, Southern Tamil Nadu): secondary_only; sources: `antrocom-sudalai`. Caution: Worshipped deity; secondary source only. Check Whitehead and Thurston.
- [ ] **Aleya** (`aleya`, Bengal and Bangladesh wetlands): secondary_only; sources: none yet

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

# Dossier guide

How an agent or contributor completes one ghost's dossier. Read `CONTRIBUTING.md` (evidence statuses, cultural context) and `research/RESEARCH.md` (design data policy) first. This guide adds the source workflow and the citation rules.

## What a complete dossier is

A ghost is "dossier complete" when all four are true:

1. **`data/ghosts.json` claims.** Every one of the 14 claim fields is either filled with a cited value or left `null`/`unknown`, and you made a real attempt to find a source for it. Write the attempt in `research_questions`: "Checked Crooke vol I ch. V and Oakley; nemesis not stated."
2. **`research/ghosts/<id>.md`.** It has the sections `Sources`, `Region`, `Behaviours`, `Abilities`, `Weaknesses` and `Triggers`, in the format of `research/ghosts/aacheri.md`. `catalogue.py` validates it.
3. **At least one non-web source.** At least one claim cites a reference from `data/references.json` (a book, gazetteer, journal or primary text), not only Wikipedia or blogs.
4. **Regional variants.** Where sources disagree, the disagreement is recorded in `variants`, not merged into one creature.

`research_status` stays `initial_notes` until a human reviewer sets it to `reviewed`. Agents never set `reviewed`.

## Workflow

1. Open `docs/research/SOURCE-MAP.md`, find the ghost, and read its sources in the order listed (Banerjee chapter, then **found in text**, then **cited by another source**, then **likely**).
2. For archive.org sources, the full text is at `https://archive.org/download/<identifier>/<identifier>_djvu.txt`. Search it for the name and its spelling variants, then read the surrounding pages in the scan. Record the page number printed in the scan, not the OCR line number.
3. Write each finding into the claim it supports. Summarise in your own words; quote at most a short phrase.
4. If you used a source that is not in `data/references.json` or `research/evidence.json`, add it first. Books and journals go in `references.json` with `covers` filled in; web pages go in `research/evidence.json` with `kind` and `limitations`.
5. If you confirmed or ruled out a `covers` entry, update it: `likely` becomes `text_confirmed` with a `locator`, or delete the entry.
6. Run, in this order:
   ```
   python3 scripts/catalogue.py
   python3 scripts/research_docs.py
   python3 scripts/sync_site.py
   python3 scripts/catalogue.py --check && python3 scripts/research_docs.py --check
   python3 -m unittest discover -s scripts/tests
   ```
7. Open one PR per ghost, or per small batch, following `AGENTS.md`.

## Citation rules

- **Every populated claim cites at least one source id** (already enforced by `catalogue.py`). Put the page or section in the claim's `note`, e.g. `"crooke-prfl-1896 vol I p. 264"`.
- **Confidence comes from the `status` field:**
  - `provisional`: one source supports it, or only web or tertiary sources.
  - `documented`: a primary or scholarly source checked at a stated page. Only use it after you have read that page.
  - `disputed`: sources conflict. Explain the conflict in `note` and `variants`.
- **Wikipedia, blogs, Scribd transcriptions and listicles are never the only basis for a `documented` claim.** They may stay as `provisional` leads, and the `limitations` text must say so.
- **Colonial ethnographies** (Crooke, Thurston, Enthoven, Risley and others) are primary evidence of what was reported, with their bias. Write "Crooke (1896) reports that…" rather than stating it as fact. Do not copy caste slurs or the "devil worship" framing into values.
- **Banerjee 2021** is the seed list. Its chapters can be cited once someone reads the print book; until then `banerjee-2021` is a locator only.
- **Do not invent** native names, dates of origin, lifespans or nemeses. `null` is a correct answer.
- **Identity checks:** a similar name in an old source is not automatically the same being (e.g. Chetak vs Chetkin, Airi vs Aayeri, Bir vs Viran). Record the match as a hypothesis in `note` or `research_questions` until a second source agrees.
- **Living traditions:** deities and spirits that are still worshipped (Kutti Chaathan, the Tulu bhutas, Mhasoba, Sudalai Madan) must not be turned into monsters in the data. Game mechanics go only in `game_design_notes` with `basis: "creative_interpretation"`.

## Where the sources and lists live

| File | What it holds |
| --- | --- |
| `data/references.json` | Bibliography: books, gazetteers, journals and primary texts, with regions, `covers`, access and verification. |
| `research/evidence.json` | Web and secondary evidence records. |
| `data/candidates.json` | Ghosts proposed for the catalogue but not added yet. |
| `docs/research/SOURCES.md` | Readable bibliography (generated). |
| `docs/research/SOURCE-MAP.md` | Per-ghost reading list for all 84 (generated). |

## Promoting a candidate ghost

1. Check that the candidate has at least one `confirmed_in_source` source, or find one.
2. Copy `data/entry-template.json` into `data/ghosts.json` with the candidate's `id`, set `seed_reference: null` and `research_status: "initial_notes"`, and fill at least classification, location and behavior with citations.
3. Delete the candidate from `data/candidates.json`.
4. Regenerate and check, as in the workflow above.
5. **Images:** `/v2/` loads `site/public/v2/cutouts/<id>.webp` for every ghost in `data/ghosts.json`, so a promoted ghost with no cutout shows a broken image. Promote only after the v2 placeholder fallback lands (see ROADMAP phase 3), or add an approved cutout in the same PR.

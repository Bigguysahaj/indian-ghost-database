# Roadmap: Prêt-à-Lok v2

The goal: a sourced, searchable corpus of Indian ghosts that readers can browse and writers or game developers can build stories and characters from. `/v2/` is the reading and browsing surface. `data/` is the corpus.

Rules that apply to every phase: `AGENTS.md` (small issues, tests first), `CONTRIBUTING.md` (evidence statuses, cultural context) and `docs/research/DOSSIER-GUIDE.md` (sources and citations). Generated files are never edited by hand.

## Phase 1: Complete the dossiers (top priority)

**Done when:** all 84 catalogue ghosts are "dossier complete" as defined in the guide (cited claims, a `research/ghosts/<id>.md` dossier, and at least one non-web reference each), ready for human review.

- Work through `docs/research/SOURCE-MAP.md` in regional batches of about 8 ghosts. Each batch issue lists its ghosts, sources and locators.
- Aacheri is done. Nishidaak, Chudail, Shankhchunni and Kutti Chaathan are tracked in their own issues (#6-#9) and are not in the batches.
- About 11 ghosts have no regional source yet (Adam Bhediya, Bayangi, Chiroguni, Ekanore, Guyasi, Hara, Kichin, Munchowa, Prapti, Supurus, Tola, Ulkamukhi and others). For these, someone has to read the Banerjee print chapter first. That needs a human with the book.
- Turn `likely` source coverage into `text_confirmed` (with a page) or delete it.
- Human review (`reviewed`) is a separate, later pass by Sahaj or a regional reader.

## Phase 2: Taxonomy and classification

**Done when:** every ghost has controlled tags, and a validator rejects unknown tags.

- Add `data/taxonomy.json` with controlled vocabularies, each term with a short definition:
  - **type:** ghost of the dead, demon, witch/sorcerer, deity-spirit, nature spirit, shapeshifter, celestial, jinn-class.
  - **region:** state and cultural region, matching `regions` in `references.json`.
  - **origin text:** oral, Puranic, epic, tantric, Islamic, Buddhist, colonial record, modern urban legend.
  - **death type:** for ghosts of the dead (childbirth, drowning, unmarried, no rites, violent, suicide).
  - **behaviour:** lures, possesses, calls by name, misleads, drinks blood, steals, guards, helps.
  - **threat level:** benign, trickster, dangerous, lethal. This describes the belief, not a game stat.
  - **appearance:** headless, backward feet, animal form, light, beautiful woman, child, giant.
  - **habitat:** tree, water, cremation ground, crossroads, hills, house, forest, marsh.
  - **time:** night, dusk, noon. **Gender.** **Protections** (iron, cane, red thread, names, mantras).
- Store tags as `extensions.tags` first (the schema allows it). Each tag points back to the claim or source that supports it. Promote it to a schema field in a versioned change (`schema_version` 0.3.0).
- Groupings follow from the tags, for example "women who died in childbirth", "headless ghosts", "ghost-lights", "Brahmin ghosts".
- Tags are assigned only from sourced claims. A tag with no source is not allowed.

## Phase 3: Search, filter and the corpus

**Done when:** a reader can answer "find a ghost from Bengal that lives in water and calls people at night" on `/v2/`, and a developer can download the same corpus as one file.

- **Corpus export:** `scripts/corpus.py` builds:
  - `data/corpus/pret-a-lok.json`: one file with ghosts, tags, references and candidates, plus a version and licence block.
  - `docs/corpus/`: a readable, book-like Markdown edition with one chapter per region or type, front matter, a bibliography and an index.

  Both are generated and checked in CI the same way as `GHOSTS.md`.
- **Search and filter on `/v2/`:** faceted filters over the taxonomy plus text search over names, aliases and claims, with shareable URLs (`?region=bengal&habitat=water`). It runs on the client from the JSON; there is no backend.
- **v2 placeholder art:** a fallback for ghosts with no cutout, which is needed before any candidate is promoted.
- **Candidates:** promote the 20 entries in `data/candidates.json` one by one (see the guide), starting with those marked `confirmed_in_source`.

## Phase 4: Images

**Done when:** every ghost has an image whose licence and status are recorded, and AI or concept art is labelled as such.

- Image record per ghost under `extensions.visual_reference`, which already exists. Fields: `kind` (`ai_concept`, `commissioned`, `public_domain_historical`, `photo_of_site`), `creator`, `licence`, `source_url`, `review_note`.
- Public-domain historical images (e.g. Burnell's plates of Tulu bhuta dancers in *Indian Antiquary*, gazetteer engravings) are preferred where they exist. Record the plate and page.
- Do not use modern book illustrations, film stills or other artists' character designs. Do not use photos of living ritual performers without consent.
- A pipeline script generates crops and cutouts from the source image and validates that every ghost has an image record.

## Phase 5: Blog posts and launch content

**Done when:** a repeatable format exists and the launch set is published.

- `docs/posts/<slug>.md`: one ghost or theme per post (for example "Konkan's fifteen ghosts", "Ghost-lights: Chirbatti and Aleya"). Each claim links to its catalogue entry and source. A short X thread version is generated from the same file.
- Start with the strongest sourced hooks: Girha, the spectral Raja of Bundi, Thlen, Dakshin Rai and Satvai.

## Phase 6: Places and directions

**Done when:** ghosts with a real, public, appropriate place have a map pin with directions.

- Add `extensions.places`: a list of `{name, lat, lon, precision, kind: haunt|shrine|region, source_ids, visit_note}`. Use district-level precision unless a published, public site is named (e.g. Burnell's Mangalore festival, Kaniyan koothu temples).
- Never pin private homes, burial grounds of a living community, or places where a source says outsiders are unwelcome.
- `/v2/` gets a map view with region outlines; directions link out to a map provider.

## Phase 7: Story and game kits

**Done when:** each ghost can be exported as a character sheet.

- A character sheet has: sourced lore (from claims), tags, regional variants, story hooks (from `cool_fact` and `origin_story`), encounter ideas, and design notes clearly labelled `creative_interpretation`.
- Output as Markdown and JSON (`docs/kits/<id>.md`), plus a "build a story" filter preset on `/v2/`.

## Order and dependencies

Phase 1 runs throughout. Phase 2 can start once about 30 dossiers exist. Phase 3 needs Phase 2's taxonomy for the filters, but the corpus export can ship early. The image fallback in Phase 3 must land before candidates are promoted. Phases 5-7 build on the corpus.

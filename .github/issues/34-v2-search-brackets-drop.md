# 34 · Top search bar with minimalist category brackets and characterful drop animation (parked plan)

**Why:** let visitors instantly filter or group the 84 ghosts on screen (by region, habitat, archetype, or keyword) while preserving `/v2/`'s quiet editorial feel.

Part of: 10. Status: **parked**. Nothing gets built until the visual direction below is chosen by the owner.

## Required first step for any agent picking this up
- **Do NOT start implementing immediately.**
- First generate and post **3–4 visual image/mockup options in a comment** covering:
  1. The minimalist top search bar and **overhead grouping brackets** clubbing related ghosts together.
  2. The **drop animation** for non-related ghosts (sequence frames or short visual sketches).
- For each option, **explain the visual style, motion character, and trade-offs plainly**, then wait for the owner to pick a direction before writing code.

## Design intent (owner)
- **Top search bar:** sits quietly at the top of `/v2/`, using the **same homogeneous font as ghost descriptions** (`Manrope`).
- **Minimalist overhead brackets:** when categorising/grouping characters on screen (e.g. by state/region, habitat, or archetype), draw a thin minimalist bracket above each cluster clubbing them together, labelled in the same homogeneous description font.
- **Drop non-related ghosts:** when searching/filtering, drop unrelated characters out of the row so matching ghosts come together.
- **Drop animation with character:** even if the effect is simple, it should feel deliberate and full of personality (not a generic fade or harsh `display: none`). Starting ideas to ideate and mock up:
  - Puppet-stage sink below an invisible baseline (staggered)
  - Paper-standee hinge/fold-back from the feet (`rotateX`)
  - Ink/mist lift and dissolve upward
  - Ghostly step-back into pale depth before clearing
- **Instant feel:** filtering and grouping must feel instantaneous as you type (no multi-hundred-ms spinner per keystroke).
  - Recommended architecture: pre-compute a rich semantic tag/category index offline for all 84 ghosts (state/region, broad region, habitat, archetype, time of day, danger/vibe, Hindi/regional aliases & terms) using a strong model once, then run a tiny `< 1 ms` client-side matcher in the browser.
  - Optional later layer: a fast Flash/Haiku-class model or tiny local embeddings for open-ended natural-language prompts, layered on top without slowing instant keyword/tag matching.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, skip the drop choreography and switch cleanly.

## Open decisions (owner has NOT decided yet)
- Exact bracket visual style (hairline square bracket, curved brace, hairline rule with tick marks) and label placement.
- Exact drop animation character (chosen from the agent's mockup options).
- Default grouping presets (e.g. Region, Habitat, Archetype) vs free-text search only.
- Whether non-matching ghosts collapse horizontally or stay as soft ghosted placeholders.

## Plan once decided
- [ ] Record the chosen mockup option and decisions here.
- [ ] Split into tiny child issues (~50 changed lines each), each with a failing-then-passing test:
  - Offline semantic tag/category index builder + validator
  - Top search bar + instant client-side filter
  - Minimalist overhead brackets for grouped characters
  - Chosen drop animation + `prefers-reduced-motion` path

## Test
- None yet. This is a parked plan. Each child issue ships its own test.

## Out of scope
- Any changes to `/` (`site/index.html`, `App.svelte`, `Card.svelte`, `Modal.svelte`).
- Requiring a paid backend or API key for basic instant search/categorisation.

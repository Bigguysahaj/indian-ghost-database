# 35 · Community donations (3D/pixel habitat models, stories, lore) with "Hire them!" credits (parked plan)

**Why:** turn each expanded ghost spread into a community-expandable folklore and indie-gamedev commons where creators can donate 3D/pixel models, habitat scenes, stories, or regional lore and get discovered through a clear "Hire them!" badge.

Part of: 10. Status: **parked**. Nothing gets built until the open decisions below are made.

## Required first step for any agent picking this up
- Before implementing UI, post **2–3 visual mockup options in a comment** showing how donated items, the **"Hire them!"** creator badge, and the quiet **"Donate / Contribute"** prompt sit inside `#panel` without cluttering `/v2/`'s editorial whitespace, and explain each style.

## What creators can donate per ghost
- **3D / pixel-style models & habitat dioramas** (`.glb`, `.vox`, sprite sheets — e.g. the character itself or their habitat environment like a Sundarbans mangrove path, Kumaon dusk trail, or bamboo grove), usable by indie game developers (and optionally via AI workflows when the donor explicitly opts in).
- **Stories, fanfic, encounters & kahawat** — short campfire tales, regional proverbs/warnings, or game dialogue inspired by the ghost.
- **Additional sourced lore & info** — regional names, local traditions, book/oral citations.
- **2D / pixel art or audio** — community art or sound effects.

## Core principles & architecture
- **Strict separation of sourced folklore vs community creations:**
  - Keep sourced claims in `data/ghosts.json` and `research/evidence.json` untouched.
  - Store community donations in a separate file (e.g. `data/contributions.json`) with schema validation: `{ ghost_id, type, title, summary, author, hire_url, license, ai_use, asset_url }`.
- **Visible "Hire them!" credit:** every donated model, story, or artwork displays creator attribution plus a direct **"Hire them!"** link (portfolio, itch.io, ArtStation, LinkedIn, or contact URL).
- **Explicit license & AI-use consent:** include both `license` (e.g. `CC0`, `CC-BY-4.0`) and `ai_use` (`allowed` | `human_only`) so artists who want to donate AI-usable 3D/habitat base models can opt in openly, while artists who want human/indie-game-only credit still feel safe contributing.
- **Zero-backend submission flow:** a subtle `Donate 3D, art, story or lore →` link in `#panel` opens a pre-filled GitHub Issue form (`.github/ISSUE_TEMPLATE/contribute-ghost.yml`) with the ghost's `id` and `name` pre-populated.
- **Zero scroll/load regression:** never bundle a heavy 3D viewer into `/v2/` initial load. Render static pills/thumbnails in `#panel`, and lazy-load any `.glb` viewer or story reader only when clicked.

## Open decisions (owner has NOT decided yet)
- Visual placement and tone of the "Hire them!" badge and donation shelf inside `#panel` (choose from agent mockup options).
- Where large donated `.glb` / `.vox` files should live (repo `public/contributions/`, GitHub Releases, or external links like itch.io/Sketchfab).
- Minimum review/moderation checklist for accepting community stories and models.

## Plan once decided
- [ ] Record the chosen visual style and asset-hosting decision here.
- [ ] Split into tiny child issues (~50 changed lines each), each with a test:
  - `data/contributions.json` schema + validator check
  - Pre-filled `.github/ISSUE_TEMPLATE/contribute-ghost.yml` + `#panel` contribute link
  - Panel donation shelf + "Hire them!" creator credit badge
  - Lazy-loaded story reader / 3D habitat preview modal

## Test
- None yet. This is a parked plan. Each child issue ships its own test.

## Out of scope
- User accounts, login, or a custom upload backend.
- Mixing unverified fanfic or creative stories into sourced folklore claims in `data/ghosts.json`.

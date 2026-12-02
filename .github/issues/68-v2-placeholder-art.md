# 68 · `/v2/`: fallback figure for ghosts without a cutout

**Why:** phase 3 (part of 65). `/v2/` loads `site/public/v2/cutouts/<id>.webp` for every ghost, so adding any candidate ghost would show a broken image.

## Acceptance
- [ ] If the cutout fails to load (or the ghost has no `extensions.visual_reference`), `/v2/` renders a styled placeholder (for example an ink silhouette with the name), not a broken image.
- [ ] The test renders a ghost id with no file and sees the placeholder.

## Files
`site/v2/index.html`, `site/src/lib/v2-*.test.js`.

## Test
`node --test site/src/lib/` (new test for the fallback).

## Out of scope
New artwork.

**Labels:** v2, feature, good-first-agent

# 32 · Ghost name is ink bleeding into paper

**Why:** the owner approved an ink-bleed name in a local preview. It replaces the plum name, its red/blue fringe and pink glow, and the `#ink` displacement filter.

Part of: 10. Spec: the owner's approved spec (exact filter markup below is copied from it).

## Acceptance
- [ ] The Google Fonts `@import` is still a single URL and adds `family=Cormorant+Garamond:wght@500` after Manrope.
- [ ] `#name` is `font-family: "Cormorant Garamond", Georgia, serif; font-size: clamp(38px, 4.6vw, 80px); font-weight: 500; letter-spacing: 0; color: #262626; padding: 8px 0; filter: url(#bleed);`. It keeps `line-height: 1.08; overflow-wrap: anywhere;`.
- [ ] `#name` has no `text-shadow`, and neither does `#teaser`.
- [ ] `<filter id="ink">` is replaced in full by the spec's `<filter id="bleed" x="-40%" y="-200%" width="180%" height="500%" color-interpolation-filters="sRGB">`. That filter contains fibre noise, `<feGaussianBlur id="bleed-spread" in="SourceAlpha" stdDeviation="2.2">`, the threshold, the near ink, and the grained pink halo. Nothing uses `url(#ink)` any more.
- [ ] The filter region stays this large, so the 28px halo is not clipped into a visible box.
- [ ] Test 14 now checks only for the old `<div id="bleed">` layer, so the new filter id does not trip it (already done in this branch).

## Test
- File: `site/src/lib/v2-ink.test.js`, test `32 · ...`
- Run: `node --test --test-name-pattern="^32 " site/src/lib/v2-ink.test.js`
- Fails today on the first assertion: the `@import` has no Cormorant Garamond. Every later check (`#262626`, `url(#bleed)`, no text-shadow, `#bleed-spread`, no `#ink`, no `feMorphology`) fails on the current file as well.
- Manual check at `/v2/`: open a ghost. The name is near-black Cormorant with a fine fibrous bleed and a faint grained pink halo. It has no coloured fringe, no hard box around the halo, and no dark outline between the letter and the bleed.

## Out of scope
- The name intro animation (33).
- Rejected during tuning (do not reintroduce): big wet wash, displacement-map bleed (lopsided), coarse blotch noise (lopsided), dark outline rim (separates letter from bleed), red/blue fringe, plum bleed colour, strong pink glow.

# 33 · Name intro blurs in through the bleed filter and lets the ink spread

**Why:** Chrome can't interpolate a CSS filter list that contains `url()`. So the intro keyframes `'url(#bleed) blur(14px)'` > `'url(#bleed) blur(0px)'` flip in one discrete step and the blur-in never plays. That was seen in headless frames. The blur has to live inside the SVG filter and be driven from JS.

Part of: 10. Depends on 32 (`#bleed` and `#bleed-spread` must exist).

## Acceptance
- [ ] In `<filter id="bleed">`, the final `<feMerge>` gets `result="inked"`. After it, as the filter's last primitive, add `<feGaussianBlur id="bleed-blur" in="inked" stdDeviation="0"/>`.
- [ ] In `show()`, the name's `animate()` keyframes animate only `letterSpacing` (`'.03em'` > `'0em'`, 1100ms ease-out). They have no `filter` key.
- [ ] Inside `if (!calm.matches) { ... }`, a single `requestAnimationFrame` loop sets:
  - `#bleed-spread` `stdDeviation` from 0.6 to 2.2 over 1600ms (ease-out cubic)
  - `#bleed-blur` `stdDeviation` from 14 to 0 over 1100ms (ease-out), ending at exactly 0
- [ ] Under reduced motion nothing animates: `#bleed-spread` stays at 2.2 and `#bleed-blur` at 0.

## Test
- File: `site/src/lib/v2-ink.test.js`, test `33 · ...`
- Run: `node --test --test-name-pattern="^33 " site/src/lib/v2-ink.test.js`
- Fails on the current implementation (old 33) because the filter's last primitive is `<feMerge>`, not `#bleed-blur`. The later checks would fail too: the keyframes still contain `filter`, and nothing reads `getElementById('bleed-blur')`.
- Manual check at `/v2/` in Chrome: open a ghost. The name visibly blurs in over about 1s rather than snapping sharp, and the bleed is present throughout and spreads outwards. The final frame is sharp, with no leftover blur. With reduced motion on, the name appears at once, sharp and fully bled.

## Out of scope
- The font, colour, filter markup and text-shadow removal (32).
- Animating the blur with CSS `filter` keyframes, in any form.
- Rejected during tuning (do not reintroduce): big wet wash, displacement-map bleed (lopsided), coarse blotch noise (lopsided), dark outline rim (separates letter from bleed), red/blue fringe, plum bleed colour, strong pink glow.

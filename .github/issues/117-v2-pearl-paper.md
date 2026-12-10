# 117 · /v2/ sits on a pearl paper texture instead of flat white

**Why:** flat `#fff` reads as a blank web page; a soft pearl paper tile makes /v2/ feel like a printed page.

## Acceptance
- [ ] In the existing `<style>` of `site/v2/index.html`, the `body` rule's `background: #fff` becomes `#f5f4f1 url(/paper/pearl.webp) repeat 0 0 / 768px` (any equivalent shorthand or longhands).
- [ ] In the phone media query (`@media (max-width: 800px), ...`), `#panel`'s `background: #fff` becomes the same paper background, so the full-screen sheet stays opaque and still hides the row behind it.
- [ ] The tile is `site/public/paper/pearl.webp` (1536px square, so it is sharp at 2x when drawn at 768 CSS px). It is committed in the same PR.
- [ ] No `paper.css` file and no `.paper` class; only the two `background` declarations change.
- [ ] `node --test site/src/lib/v2-paper.test.js` passes, and `node --test site/src/lib/*.test.js` still passes.
- [ ] PR shows before/after screenshots: desktop, and a 390x844 phone with a ghost open.

## Files
`site/v2/index.html`, `site/public/paper/pearl.webp` (new), `site/src/lib/v2-paper.test.js`.

## Test
- File: `site/src/lib/v2-paper.test.js` (static check of the `<style>` block, no browser)
- Run: `node --test site/src/lib/v2-paper.test.js`
- Fails today: `body` and the phone `#panel` both have `background: #fff` and no `/paper/pearl.webp` tile. The third test (no `paper.css` / `.paper` class) passes now and guards the approach.
- The test does not check the image file exists; the reviewer checks that `site/public/paper/pearl.webp` is in the diff and loads (no 404) in the screenshots.

## Out of scope
- `/cards` and any other page.
- A dark theme (none on `main` yet in `site/v2/index.html`; when one lands, it keeps its own colours).
- Restyling pills, tags, `#note`, `.round` buttons or the desktop `#panel` (which has no background).
- Generating or tuning the texture image itself.

**Labels:** design, good-first-agent

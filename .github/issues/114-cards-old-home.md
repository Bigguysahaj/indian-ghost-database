# 114 · Serve the old home page at `/cards` by copying `dist/index.html` to `dist/cards.html`

**Why:** since `/` now 302s to `/v2/` (113), the owner wants the old home page still reachable at https://pretalok.art/cards.

`dist/cards.html` sits at the same depth as `dist/index.html`, so its relative `./assets/`, `data/`, `images/` and `v2/` URLs keep working. `site/wrangler.jsonc` uses `html_handling: "auto-trailing-slash"`, which serves `cards.html` at `/cards`.

## Acceptance
- [ ] The `build` script in `site/package.json` is `vite build && cp dist/index.html dist/cards.html` (or an equivalent post-step after `vite build`).
- [ ] After `npm run build` in `site/`, `dist/cards.html` is byte-identical to `dist/index.html`.
- [ ] No rule in `site/public/_redirects` matches `/cards`, `/cards/` or `/cards.html` (113's `/ /v2/ 302` stays as is).
- [ ] Manual, after deploy: `curl -sI https://pretalok.art/cards` shows `200`, and the page loads ghosts and images with no 404s in the network tab.

## Files
`site/package.json`, `site/src/lib/cards.test.js` (new).

## Test
- File: `site/src/lib/cards.test.js`, tests `114 · ...`
- Run: `node --test site/src/lib/cards.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today: `build must copy dist/index.html to dist/cards.html after vite build`. The test runs only the steps after `vite build` against a fake `dist/`, so it needs no `npm install`. Checked: it passes with `vite build && cp dist/index.html dist/cards.html`; the redirect check would fail on a splat such as `/* /v2/ 302`.

## Out of scope
- Vercel config (`vercel.json`).
- A third Vite entry or a `site/cards/` directory.
- Changing the old home page, `og:url` or link-preview tags.
- `site/wrangler.jsonc`, `_headers`, or a redirect from `/cards/` to `/cards`.

**Labels:** feature, good-first-agent

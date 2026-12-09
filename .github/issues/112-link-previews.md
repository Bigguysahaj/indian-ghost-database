# 112 · Link previews: Open Graph and Twitter card tags on `/` and `/v2/` with a shared `/og.png`

**Why:** links to https://pretalok.art shared at launch should unfurl as a large card showing the Prêt-à-Lok masthead and ghost row, not a bare URL.

## Acceptance
- [ ] `site/public/og.png` exists: a 1200x630 PNG screenshot of `/v2/` showing the Prêt-à-Lok masthead and the ghost row (Vite copies it to `dist/og.png`, served at `/og.png`).
- [ ] In the `<head>` of both `site/index.html` and `site/v2/index.html`:
  - `<meta property="og:type" content="website">`
  - `og:url`: `https://pretalok.art/` on `/`, `https://pretalok.art/v2/` on `/v2/` (trailing slash, matching `auto-trailing-slash`).
  - `og:title` equal to that page's `<title>`.
  - `og:description` equal to the existing `/` meta description ("An open, community-expandable catalogue of Indian ghosts and folklore, sourced and cited for game developers."). `/v2/` has no description of its own, so it reuses this one.
  - `og:image` = `https://pretalok.art/og.png`, `og:image:width` = `1200`, `og:image:height` = `630`, and a non-empty `og:image:alt`.
  - `<meta name="twitter:card" content="summary_large_image">`. X falls back to the `og:*` tags for title, description and image, so `twitter:title` etc. are not needed.
- [ ] All URLs are absolute `https://pretalok.art/...`.
- [ ] Manual: after deploy, paste both URLs into a card validator (for example opengraph.xyz) and check the large image card shows.

## Files
`site/index.html`, `site/v2/index.html`, `site/public/og.png` (new), `site/src/lib/og.test.js` (new).

## Test
- File: `site/src/lib/og.test.js`, tests `112 · ...`
- Run: `node --test site/src/lib/og.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today: neither page has `og:*` or `twitter:card` tags, and `site/public/og.png` does not exist (ENOENT).
- The test checks the PNG size, not what it shows. Check the screenshot content by eye.

## Out of scope
- Per-ghost previews or dynamically generated images.
- Changing either page's `<title>`, or adding a `<meta name="description">` to `/v2/`.
- `twitter:site` / `twitter:creator` handles, favicons, `canonical` links.
- `site/wrangler.jsonc` or `_headers` changes.

**Labels:** feature, good-first-agent

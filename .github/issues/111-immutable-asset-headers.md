# 111 · Cache Vite's hashed bundles as immutable with `site/public/_headers`

**Why:** files in `/assets/` have content-hashed names, so browsers and Cloudflare's edge can cache them for a year without revalidating.

Independent of 110. Vite copies `public/_headers` to `dist/_headers`, where Workers Static Assets reads it.

## Acceptance
- [ ] `site/public/_headers` exists.
- [ ] It has a `/assets/*` rule with the header `Cache-Control: public, max-age=31536000, immutable`.
- [ ] No rule matches HTML, `/data/*` or `/images/*`. These names are not hashed, so long-lived caching would serve stale files.
- [ ] After `cd site && npm run build`, `dist/_headers` exists (manual check).

## Files
`site/public/_headers`, `site/src/lib/headers.test.js`.

## Test
- File: `site/src/lib/headers.test.js`, test `111 · ...`
- Run: `node --test site/src/lib/headers.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today because `site/public/_headers` does not exist (ENOENT).

## Out of scope
- Security headers (CSP, HSTS, etc.).
- Caching rules for `/data/*`, `/images/*` or HTML.
- `site/wrangler.jsonc` (see 110).

**Labels:** feature, good-first-agent

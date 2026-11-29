# 30 · `/v2` without a trailing slash redirects to `/v2/`

**Why:** verified on the live site. `/v2` serves the page, but relative URLs like `cutouts/<id>.webp` then resolve to `/cutouts/...` and return 404, so no ghosts show. `/v2/` works with no failed requests.

Part of: 10.

## Acceptance
- [ ] `site/vercel.json` exists and contains `{"trailingSlash": true}`. The Vercel project root is `site/`, and no `vercel.json` exists yet.
- [ ] `/v2` returns a redirect to `/v2/`.
- [ ] `/` still loads.
- [ ] On `/v2/` the artwork loads with no failed requests.

## Test
- File: `site/src/lib/vercel.test.js`, test `30 · ...`
- Run: `node --test site/src/lib/vercel.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today because `site/vercel.json` does not exist (ENOENT).
- Manual check on the Vercel preview: open `/v2` and confirm it redirects to `/v2/`. Open `/` and confirm it loads. On `/v2/`, the ghost artwork shows and the Network tab has no failed requests.

## Out of scope
- Rewriting relative URLs in `site/v2/index.html` as absolute paths.
- Any other Vercel settings (headers, rewrites, clean URLs).

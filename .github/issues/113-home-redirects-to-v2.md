# 113 · Redirect `/` to `/v2/` with a 302 in `site/public/_redirects`

**Why:** the owner wants https://pretalok.art/ to open `/v2/` by default, while keeping the old home page code in the repo.

Vite copies `public/_redirects` to `dist/_redirects`, where Workers Static Assets (`site/wrangler.jsonc`) reads it. 302 (temporary), so browsers and search engines do not cache the move and it can be undone.

## Acceptance
- [ ] `site/public/_redirects` exists with the single rule `/ /v2/ 302`.
- [ ] No rule matches any other path: `/v2/`, `/index.html`, `/data/*`, `/images/*`, `/assets/*`, `/og.png` (no splats such as `/*`).
- [ ] `site/index.html` and the old home page code stay in the repo, and Vite still builds both entries.
- [ ] Manual, after deploy: `curl -sI https://pretalok.art/` shows `302` with `location: /v2/`, and `curl -sI https://pretalok.art/data/index.json` shows `200`.

## Files
`site/public/_redirects` (new), `site/src/lib/redirects.test.js` (new).

## Test
- File: `site/src/lib/redirects.test.js`, test `113 · ...`
- Run: `node --test site/src/lib/redirects.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today: `site/public/_redirects` does not exist (ENOENT). Checked: it passes with `/ /v2/ 302` and fails with `/* /v2/ 302`.

## Out of scope
- Vercel config (`vercel.json`).
- Deleting or changing the old home page (`site/index.html`, its Svelte code).
- A permanent (301) redirect, or changing `og:url` / link-preview tags (see 112).
- `site/wrangler.jsonc` or `_headers` changes.

**Labels:** feature, good-first-agent

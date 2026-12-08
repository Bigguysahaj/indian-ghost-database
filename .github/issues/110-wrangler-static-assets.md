# 110 · Add `site/wrangler.jsonc` for static-only Cloudflare Workers Static Assets

**Why:** the Vite build in `site/dist` should deploy to Cloudflare as static assets only, with no Worker script, so serving stays free and unmetered.

## Acceptance
- [ ] `site/wrangler.jsonc` exists. It may contain comments and trailing commas.
- [ ] `"name": "indian-ghost-database"`.
- [ ] `"compatibility_date": "2026-12-08"`.
- [ ] `"assets": { "directory": "./dist", "html_handling": "auto-trailing-slash" }`.
- [ ] No top-level `main`, and no `assets.run_worker_first`. Any of these would put a Worker in front of requests, and Worker requests are billed.
- [ ] No `cache` key anywhere in the file.
- [ ] `cd site && npm run build && npx wrangler deploy --dry-run` succeeds (manual check).

## Files
`site/wrangler.jsonc`, `site/src/lib/wrangler.test.js`.

## Test
- File: `site/src/lib/wrangler.test.js`, test `110 · ...`
- Run: `node --test site/src/lib/wrangler.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today because `site/wrangler.jsonc` does not exist (ENOENT).

## Out of scope
- Cache headers (see 111).
- Custom domains, routes, CI deploy workflow, removing `site/vercel.json`.
- Adding `wrangler` to `devDependencies`.

**Labels:** feature, good-first-agent

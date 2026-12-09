# 116 · Use `npx wrangler preview` for Cloudflare non-production builds

**Why:** preview (non-production branch) builds fail because `wrangler versions upload` hits a name-mismatch error (cloudflare/workers-sdk#15682); `npx wrangler preview` avoids it.

## Acceptance
- [ ] `site/wrangler.jsonc` has a top-level `"previews": {}` (required by `wrangler preview`). Nothing else in it changes.
- [ ] The `**Cloudflare Workers**` line in `site/README.md` says non-production branch command `npx wrangler preview`, and no longer mentions `versions upload`. Deploy command stays `npx wrangler deploy`.
- [ ] Owner sets the non-production branch deploy command to `npx wrangler preview` in the Cloudflare dashboard (manual; note it in the PR).
- [ ] `node --test site/src/lib/*.test.js` passes (including the unchanged `site/src/lib/wrangler.test.js`, which has no key whitelist and so allows `previews`).

## Files
`site/wrangler.jsonc`, `site/README.md`, `site/src/lib/hosting.test.js` (already updated: 115 no longer requires `versions upload`; new `116 · ...` test).

## Test
- File: `site/src/lib/hosting.test.js`, test `116 · non-production builds use npx wrangler preview`
- Run: `node --test site/src/lib/hosting.test.js`
- Fails today: the README line says `npx wrangler versions upload` and `site/wrangler.jsonc` has no `previews` key.

## Out of scope
- Production deploy (`npx wrangler deploy`) and any other `wrangler.jsonc` keys.
- Preview URLs/aliases config, custom domains, CI workflows, adding `wrangler` to `devDependencies`.
- Older `.github/issues/*.md` that mention `versions upload`.

**Labels:** chore, good-first-agent

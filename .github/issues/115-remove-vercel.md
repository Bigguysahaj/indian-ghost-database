# 115 · Remove Vercel; document Cloudflare Workers as the only host

**Why:** the owner is switching Vercel off, so Cloudflare is the only host and the Vercel config and docs are dead weight.

## Acceptance
- [ ] `site/vercel.json` is deleted. Its `trailingSlash` job is already done by `assets.html_handling: "auto-trailing-slash"` in `site/wrangler.jsonc` (issue 110).
- [ ] `site/src/lib/vercel.test.js` is deleted.
- [ ] The `**Vercel**` line in `site/README.md` (about line 39) is replaced by one `**Cloudflare Workers**` line: root directory `site`, build `npm run build`, deploy `npx wrangler deploy`, non-production `npx wrangler versions upload`.
- [ ] `site/README.md` no longer mentions Vercel anywhere.
- [ ] `node --test site/src/lib/*.test.js` passes.

## Files
`site/vercel.json` (delete), `site/src/lib/vercel.test.js` (delete), `site/README.md`, `site/src/lib/hosting.test.js`.

## Test
- File: `site/src/lib/hosting.test.js`, tests `115 · ...`
- Run: `node --test site/src/lib/hosting.test.js` (also picked up by `node --test site/src/lib/*.test.js`)
- Fails today: `site/vercel.json` and `site/src/lib/vercel.test.js` exist, and `site/README.md` has a Vercel line and no Cloudflare Workers line.

## Out of scope
- The `**Cloudflare Pages**` line in `site/README.md`.
- Historical mentions of Vercel in older `.github/issues/*.md` files.
- Turning off the Vercel project or its Git integration (owner does this in the Vercel dashboard).
- CI deploy workflow, custom domains, adding `wrangler` to `devDependencies`.

**Labels:** chore, good-first-agent

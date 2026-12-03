// Test helper (not shipped): serves site/ (with site/public/ as fallback) and opens /v2/ in headless Chromium.
// Used by v2-phone.test.js and v2-title.test.js. External requests (Google Fonts) are blocked so runs are offline and stable.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const SITE = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };

export const IPHONE_13 = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
export const IPHONE_13_LANDSCAPE = { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
export const DESKTOP = { viewport: { width: 1280, height: 720 } };

export async function startV2() {
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const rel = normalize(path).replace(/^([/\\])+/, '');
    for (const root of [SITE, join(SITE, 'public')]) {
      try {
        const body = await readFile(join(root, rel));
        res.writeHead(200, { 'content-type': TYPES[extname(rel)] ?? 'application/octet-stream' });
        return res.end(body);
      } catch {}
    }
    res.writeHead(404).end();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();

  async function open(device) {
    const ctx = await browser.newContext(device);
    await ctx.route('**/*', (route) => (route.request().url().startsWith(origin) ? route.continue() : route.abort()));
    const page = await ctx.newPage();
    await page.goto(`${origin}/v2/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.fig');
    await page.waitForTimeout(300);
    return page;
  }
  async function close() { await browser.close(); server.close(); }
  return { open, close };
}

// Rounded [left, top, right, bottom] of an element, for layout assertions.
export const box = (page, selector, i = 0) => page.evaluate(([s, n]) => {
  const r = document.querySelectorAll(s)[n]?.getBoundingClientRect();
  return r ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null;
}, [selector, i]);

// Captures a cover picture for each lesson from its live page (first screen, 1280×800 → 800×500 WebP).
// Usage:  npm run covers                 → only lessons that have no cover yet
//         npm run covers -- twelve-tenses joy-gap   → (re)capture these
//         npm run covers -- --all        → recapture everything
// Needs Microsoft Edge or Google Chrome installed (uses the system browser, no download).
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const lessons = JSON.parse(readFileSync(new URL('src/data/lessons.json', root), 'utf8'));
const base = 'https://mohammedalmudhafar25-png.github.io/wh-talk/';
const outDir = new URL('public/covers/', root);
mkdirSync(outDir, { recursive: true });

const args = process.argv.slice(2);
const all = args.includes('--all');
const picked = args.filter((a) => !a.startsWith('--'));
const todo = lessons.filter((l) =>
  picked.length ? picked.includes(l.slug) : all || !existsSync(new URL(`${l.slug}.webp`, outDir)),
);
if (!todo.length) { console.log('All lessons already have covers.'); process.exit(0); }

let browser;
for (const channel of ['msedge', 'chrome']) {
  try { browser = await chromium.launch({ channel }); break; } catch { /* try next */ }
}
if (!browser) { console.error('Install Microsoft Edge or Google Chrome to capture covers.'); process.exit(1); }

const queue = [...todo];
const worker = async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', colorScheme: 'light' });
  const page = await ctx.newPage();
  while (queue.length) {
    const l = queue.shift();
    try {
      await page.goto(base + l.path, { waitUntil: 'load', timeout: 90000 });
      await page.waitForTimeout(3500);
      const png = await page.screenshot({ type: 'png' });
      const img = sharp(png).resize(800, 500);
      await img.clone().webp({ quality: 72, effort: 6 }).toFile(fileURLToPath(new URL(`${l.slug}.webp`, outDir)));
      // JPEG twin for link previews (WhatsApp etc. don't all render WebP)
      await img.clone().jpeg({ quality: 78, mozjpeg: true }).toFile(fileURLToPath(new URL(`${l.slug}.jpg`, outDir)));
      console.log('ok  ', l.slug);
    } catch (e) {
      console.log('FAIL', l.slug, e.message.split('\n')[0]);
    }
  }
  await ctx.close();
};
await Promise.all([worker(), worker(), worker()]);
await browser.close();

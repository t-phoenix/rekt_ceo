#!/usr/bin/env node
/**
 * Screenshot curated tweet URLs using system Chrome (Playwright).
 * Reads research/rekt-stories/screenshot-targets.json
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targetsPath = path.join(ROOT, 'research/rekt-stories/screenshot-targets.json');
const outDir = path.join(ROOT, 'research/rekt-stories/screenshots');
const limit = Number(process.argv.find((_, i, a) => a[i - 1] === '--limit') || 10);

const targets = JSON.parse(fs.readFileSync(targetsPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({
  viewport: { width: 900, height: 1400 },
  deviceScaleFactor: 2,
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
});
const page = await context.newPage();
const results = [];

for (const t of targets.slice(0, limit)) {
  const url = t.url || `https://x.com/i/status/${t.id}`;
  const file = path.join(outDir, `${t.id}.png`);
  process.stdout.write(`Shot @${t.author?.userName || '?'} ${t.id}… `);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(3500);
    const article = page.locator('article').first();
    if (await article.count()) await article.screenshot({ path: file });
    else await page.screenshot({ path: file, fullPage: false });
    const bytes = fs.statSync(file).size;
    results.push({ id: t.id, url, file: path.relative(ROOT, file), bytes, ok: bytes > 5000 });
    console.log(bytes);
  } catch (err) {
    results.push({ id: t.id, url, error: err.message, ok: false });
    console.log('FAIL', err.message);
  }
}

await browser.close();
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(results, null, 2));
console.log(`Done ${results.filter((r) => r.ok).length}/${results.length}`);

#!/usr/bin/env node
/**
 * Campaign poster compositor — Lane B + Lane C.
 *
 * Lane B layouts: ritual | culture-stamp
 * Lane C layouts: memetic-split | meme-led-frame | poster-led | receipt-ticket | evidence-board
 *
 * Usage:
 *   node scripts/compose-campaign-poster.mjs --day 5
 *   node scripts/compose-campaign-poster.mjs --brief packages/campaign-week-01/day-05/poster-brief.json
 */
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { ROOT, padDay } from './lib/shared.mjs';
import {
  buildMemeticSplitHtml,
  buildMemeLedFrameHtml,
  buildPosterLedHtml,
  buildReceiptTicketHtml,
  buildEvidenceBoardHtml,
} from './lib/lane-c-layouts.mjs';

function arg(flag, fallback = null) {
  const i = process.argv.indexOf(flag);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

function has(flag) {
  return process.argv.includes(flag);
}

function defaultBriefPath(day, week = 'campaign-week-01') {
  return path.join(ROOT, 'packages', week || 'campaign-week-01', `day-${padDay(day)}`, 'poster-brief.json');
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fileUrl(absPath) {
  return `file://${absPath}`;
}

function buildRitualHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const pointsHtml = points
    .map(
      (p) =>
        `<li><span class="dot"></span><span class="pt">${escapeHtml(p)}</span></li>`,
    )
    .join('\n');

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "ImpactLocal";
    src: local("Impact"), url("file:///System/Library/Fonts/Supplemental/Impact.ttf");
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
  .board {
    position: relative; width: ${w}px; height: ${h}px;
    background:
      radial-gradient(ellipse 90% 55% at 50% -5%, rgba(245,197,24,0.18), transparent 55%),
      radial-gradient(ellipse 70% 50% at 100% 100%, rgba(232,48,122,0.14), transparent 50%),
      radial-gradient(ellipse 55% 40% at 0% 85%, rgba(77,191,191,0.10), transparent 55%),
      linear-gradient(165deg, #12131f 0%, #0D0E1A 42%, #0a0b14 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif; overflow: hidden;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.08;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .edge { position: absolute; inset: 28px; border: 1px solid rgba(245,197,24,0.22); border-radius: 4px; pointer-events: none; }
  .edge::after { content: ""; position: absolute; inset: 8px; border: 1px solid rgba(245,197,24,0.08); }
  .chip {
    position: absolute; top: 64px; left: 72px; display: inline-flex; align-items: center; gap: 10px;
    padding: 10px 16px; border: 1px solid rgba(245,197,24,0.55); background: rgba(13,14,26,0.65);
    color: #F5C518; font-family: "Avenir Next Condensed", "DIN Condensed", "Avenir Next", sans-serif;
    font-weight: 700; font-size: 22px; letter-spacing: 0.22em; text-transform: uppercase;
  }
  .chip .pulse { width: 8px; height: 8px; border-radius: 50%; background: #E8307A; box-shadow: 0 0 0 3px rgba(232,48,122,0.25); }
  .brand-mark {
    position: absolute; top: 58px; right: 64px; font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 20px; letter-spacing: 0.18em; color: rgba(245,245,240,0.55); text-transform: uppercase;
  }
  .hero { position: absolute; left: 72px; right: 72px; top: 280px; text-align: center; }
  .headline {
    font-family: "Avenir Next", "Futura", sans-serif; font-weight: 800; font-size: 128px; line-height: 0.92;
    letter-spacing: 0.04em; color: #F5C518; text-shadow: 0 0 40px rgba(245,197,24,0.22), 0 2px 0 rgba(0,0,0,0.35);
  }
  .support { margin-top: 28px; font-size: 34px; font-weight: 500; letter-spacing: 0.08em; color: rgba(245,245,240,0.82); }
  .rule { width: 72px; height: 3px; margin: 36px auto 0; background: linear-gradient(90deg, transparent, #E8307A, #F5C518, transparent); }
  .points { position: absolute; left: 50%; top: 560px; transform: translateX(-50%); list-style: none; display: flex; flex-direction: column; gap: 18px; min-width: 420px; }
  .points li { display: flex; align-items: center; gap: 16px; justify-content: center; }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: #4DBFBF; flex: 0 0 auto; }
  .pt { font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif; font-size: 28px; font-weight: 600; letter-spacing: 0.12em; text-transform: lowercase; color: rgba(245,245,240,0.72); }
  .sticker-wrap { position: absolute; left: 56px; bottom: 120px; width: 240px; transform: rotate(-6deg); }
  .sticker-wrap img { width: 210px; height: auto; filter: drop-shadow(0 10px 18px rgba(0,0,0,0.55)); }
  .bubble {
    position: absolute; left: 170px; bottom: 250px; max-width: 220px; padding: 12px 14px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif; font-size: 18px; letter-spacing: 0.02em; line-height: 1.15;
    border-radius: 4px; box-shadow: 4px 4px 0 rgba(232,48,122,0.85); transform: rotate(-2deg);
  }
  .bubble::after {
    content: ""; position: absolute; left: 18px; bottom: -10px; border-width: 10px 8px 0 8px; border-style: solid;
    border-color: #F5F5F0 transparent transparent transparent;
  }
  .badge { position: absolute; right: 64px; bottom: 118px; width: 150px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .footer {
    position: absolute; left: 0; right: 0; bottom: 52px; text-align: center;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif; font-size: 22px; letter-spacing: 0.2em;
    color: rgba(245,245,240,0.45); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="edge"></div>
    <div class="chip"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
    <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
    <div class="hero">
      <div class="headline">${escapeHtml(brief.headline || 'CLOCK IN.')}</div>
      <div class="support">${escapeHtml(brief.support || '')}</div>
      <div class="rule"></div>
    </div>
    <ul class="points">${pointsHtml}</ul>
    ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
    <div class="sticker-wrap"><img src="${assetUrls.sticker}" alt="" /></div>
    <img class="badge" src="${assetUrls.badge}" alt="" />
    <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
  </div>
</body>
</html>`;
}

function buildCultureStampHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const stamp = brief.stamp_line || '';
  const closingLines = (brief.closing_lines && brief.closing_lines.length
    ? brief.closing_lines
    : String(brief.closing_line || 'make it · ship it · leave a receipt')
        .split(/\s*·\s*|\s*\|\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
  ).slice(0, 3);
  const secondary = assetUrls.secondary
    ? `<img class="glasses" src="${assetUrls.secondary}" alt="" />`
    : '';

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "ImpactLocal";
    src: local("Impact"), url("file:///System/Library/Fonts/Supplemental/Impact.ttf");
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
  .board {
    position: relative; width: ${w}px; height: ${h}px; overflow: hidden;
    background:
      radial-gradient(ellipse 85% 42% at 12% 18%, rgba(232,48,122,0.30), transparent 55%),
      radial-gradient(ellipse 65% 45% at 92% 12%, rgba(245,197,24,0.18), transparent 50%),
      radial-gradient(ellipse 70% 50% at 70% 78%, rgba(77,191,191,0.16), transparent 55%),
      linear-gradient(205deg, #16101a 0%, #0D0E1A 48%, #080910 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: soft-light;
  }
  .slash {
    position: absolute; left: -18%; top: 62%; width: 140%; height: 160px;
    background: linear-gradient(90deg, rgba(232,48,122,0.0), rgba(232,48,122,0.22), rgba(245,197,24,0.16), rgba(232,48,122,0.0));
    transform: rotate(-7deg);
    border-top: 1px solid rgba(245,245,240,0.08);
    border-bottom: 1px solid rgba(245,245,240,0.08);
    pointer-events: none;
  }
  .frame {
    position: absolute; inset: 24px;
    border: 2px solid rgba(232,48,122,0.45);
    box-shadow: inset 0 0 0 1px rgba(245,197,24,0.12);
    pointer-events: none;
  }
  .corner-tl, .corner-br {
    position: absolute; width: 24px; height: 24px; border: 2px solid #F5C518; pointer-events: none;
  }
  .corner-tl { top: 18px; left: 18px; border-right: 0; border-bottom: 0; }
  .corner-br { right: 18px; bottom: 18px; border-left: 0; border-top: 0; }

  .stack {
    position: absolute;
    inset: 44px 44px 40px;
    display: flex;
    flex-direction: column;
  }
  .topbar {
    display: flex; align-items: center; justify-content: space-between;
    flex: 0 0 auto;
  }
  .chips { display: flex; gap: 10px; align-items: center; }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 12px; border: 1px solid rgba(232,48,122,0.7);
    background: rgba(13,14,26,0.72); color: #E8307A;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 16px; letter-spacing: 0.2em; text-transform: uppercase;
  }
  .chip.gold { border-color: rgba(245,197,24,0.65); color: #F5C518; }
  .chip .pulse { width: 7px; height: 7px; border-radius: 50%; background: #4DBFBF; }
  .brand-mark {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 16px; letter-spacing: 0.2em;
    color: rgba(245,245,240,0.5); text-transform: uppercase;
  }

  .hero { flex: 0 0 auto; margin-top: 22px; }
  .kicker {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 18px; font-weight: 700; letter-spacing: 0.28em;
    color: #4DBFBF; text-transform: uppercase; margin-bottom: 10px;
  }
  .headline {
    font-family: "Avenir Next", "Futura", sans-serif;
    font-weight: 800; font-size: 96px; line-height: 0.9;
    letter-spacing: 0.02em; color: #E8307A;
    text-shadow: 0 0 48px rgba(232,48,122,0.28), 5px 5px 0 rgba(0,0,0,0.35);
  }
  .support {
    margin-top: 12px;
    font-size: 26px; font-weight: 500; letter-spacing: 0.03em;
    color: rgba(245,245,240,0.88);
  }
  .stamp {
    display: inline-block; margin-top: 14px;
    padding: 8px 14px;
    border: 2px dashed rgba(245,197,24,0.7);
    color: #F5C518;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 20px; letter-spacing: 0.06em; text-transform: uppercase;
    transform: rotate(-3deg);
    background: rgba(13,14,26,0.45);
  }

  .recipe {
    flex: 0 0 auto;
    margin-top: 22px;
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;
  }
  .recipe .card {
    border: 1px solid rgba(245,245,240,0.16);
    background: rgba(8,9,16,0.62);
    padding: 18px 14px 16px;
  }
  .recipe .idx {
    display: block;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 15px; letter-spacing: 0.18em; color: #F5C518; margin-bottom: 8px;
  }
  .recipe .pt {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 24px; font-weight: 700; letter-spacing: 0.04em;
    text-transform: lowercase; color: rgba(245,245,240,0.88); line-height: 1.15;
  }

  .lower {
    flex: 1 1 auto;
    margin-top: 16px;
    position: relative;
    display: flex;
    align-items: stretch;
    min-height: 0;
    border: 1px solid rgba(245,245,240,0.14);
    background:
      radial-gradient(ellipse 70% 90% at 18% 50%, rgba(232,48,122,0.20), transparent 60%),
      radial-gradient(ellipse 50% 80% at 88% 50%, rgba(245,197,24,0.10), transparent 55%),
      rgba(8,9,16,0.5);
    overflow: hidden;
  }
  .closing-inner {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 18px 22px;
    max-width: 58%;
  }
  .closing-label {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 13px; font-weight: 700; letter-spacing: 0.22em;
    color: #4DBFBF; text-transform: uppercase;
  }
  .closing-lines {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    justify-content: space-evenly;
    padding: 6px 0;
  }
  .closing-lines span {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 52px; font-weight: 800; letter-spacing: 0.02em;
    text-transform: lowercase; color: rgba(245,245,240,0.94); line-height: 0.96;
  }
  .closing-lines span:nth-child(2) { color: #F5C518; }
  .closing-lines span:nth-child(3) { color: #E8307A; }
  .sticker-stage {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 42%;
  }
  .bubble {
    max-width: 190px;
    padding: 9px 11px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 16px; letter-spacing: 0.02em; line-height: 1.15;
    border-radius: 3px; box-shadow: 4px 4px 0 #4DBFBF;
    transform: rotate(3deg);
    text-align: center;
  }
  .sticker-wrap { transform: rotate(5deg); }
  .sticker-wrap img {
    width: 280px; height: auto;
    filter: drop-shadow(0 12px 22px rgba(0,0,0,0.55));
  }

  .brand-rail {
    flex: 0 0 auto;
    margin-top: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .brand-left { display: flex; align-items: center; gap: 14px; }
  .badge { width: 86px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .glasses {
    width: 78px;
    filter: drop-shadow(0 6px 10px rgba(0,0,0,0.4));
    transform: rotate(-8deg);
  }
  .footer {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 20px; letter-spacing: 0.18em;
    color: rgba(245,245,240,0.48); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="slash"></div>
    <div class="frame"></div>
    <div class="corner-tl"></div>
    <div class="corner-br"></div>
    <div class="stack">
      <div class="topbar">
        <div class="chips">
          <div class="chip gold"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
          ${brief.chip_secondary ? `<div class="chip">${escapeHtml(brief.chip_secondary)}</div>` : ''}
        </div>
        <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      </div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'POST IT.')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
        ${stamp ? `<div class="stamp">${escapeHtml(stamp)}</div>` : ''}
      </div>
      <div class="recipe">
        ${points
          .map(
            (p, i) =>
              `<div class="card"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="pt">${escapeHtml(p)}</span></div>`,
          )
          .join('\n')}
      </div>
      <div class="lower">
        <div class="closing-inner">
          <div class="closing-label">today's ship</div>
          <div class="closing-lines">
            ${closingLines.map((line) => `<span>${escapeHtml(line)}</span>`).join('\n')}
          </div>
        </div>
        <div class="sticker-stage">
          ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
          <div class="sticker-wrap"><img src="${assetUrls.sticker}" alt="" /></div>
        </div>
      </div>
      <div class="brand-rail">
        <div class="brand-left">
          <img class="badge" src="${assetUrls.badge}" alt="" />
          ${secondary}
        </div>
        <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildHtml(brief, assetUrls) {
  const w = brief.canvas?.width ?? 1080;
  const h = brief.canvas?.height ?? 1350;
  const layout = brief.layout || 'ritual';
  if (layout === 'culture-stamp') return buildCultureStampHtml(brief, assetUrls, w, h);
  if (layout === 'memetic-split') return buildMemeticSplitHtml(brief, assetUrls, w, h);
  if (layout === 'meme-led-frame') return buildMemeLedFrameHtml(brief, assetUrls, w, h);
  if (layout === 'poster-led') return buildPosterLedHtml(brief, assetUrls, w, h);
  if (layout === 'receipt-ticket') return buildReceiptTicketHtml(brief, assetUrls, w, h);
  if (layout === 'evidence-board') return buildEvidenceBoardHtml(brief, assetUrls, w, h);
  return buildRitualHtml(brief, assetUrls, w, h);
}

function resolveAsset(outDir, rel) {
  if (!rel) return null;
  const abs = path.resolve(outDir, rel);
  return fs.existsSync(abs) ? abs : null;
}

async function main() {
  const day = Number(arg('--day', '2'));
  const week = arg('--week', 'campaign-week-01');
  const briefPath = path.resolve(arg('--brief', defaultBriefPath(day, week)));
  if (!fs.existsSync(briefPath)) {
    console.error(`Missing poster brief: ${briefPath}`);
    process.exit(1);
  }
  const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
  const outDir = path.dirname(briefPath);
  const outPath = path.resolve(outDir, brief.output || 'poster.png');
  const htmlPath = path.join(outDir, '.poster-artboard.html');

  const assets = brief.assets || {};
  const badge = resolveAsset(outDir, assets.badge);
  if (!badge) {
    console.error('Missing brief.assets.badge');
    process.exit(1);
  }

  const assetUrls = { badge: fileUrl(badge) };
  for (const key of [
    'sticker',
    'sticker_left',
    'sticker_right',
    'meme',
    'secondary',
    'frame',
  ]) {
    const p = resolveAsset(outDir, assets[key]);
    if (p) assetUrls[key] = fileUrl(p);
  }

  const layout = brief.layout || 'ritual';
  if (layout === 'memetic-split') {
    if (!assetUrls.sticker_left && !assetUrls.sticker) {
      console.error('Missing sticker_left (or sticker) for memetic-split');
      process.exit(1);
    }
  } else if (!assetUrls.sticker && !assetUrls.meme && layout !== 'ritual' && layout !== 'culture-stamp') {
    // Lane B still needs sticker — ritual/culture-stamp also need sticker
  }
  if (['ritual', 'culture-stamp', 'poster-led', 'receipt-ticket', 'evidence-board', 'meme-led-frame'].includes(layout)) {
    if (!assetUrls.sticker && !assetUrls.meme) {
      console.error('Missing brief.assets.sticker (or meme)');
      process.exit(1);
    }
  }

  const html = buildHtml(brief, assetUrls);
  fs.writeFileSync(htmlPath, html);

  const w = brief.canvas?.width ?? 1080;
  const h = brief.canvas?.height ?? 1350;

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: w, height: h, deviceScaleFactor: 2 },
  });
  await page.goto(fileUrl(htmlPath), { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  await page.locator('#board').screenshot({ path: outPath, type: 'png' });
  await browser.close();

  if (!has('--keep-html')) fs.unlinkSync(htmlPath);

  const creativePath = path.join(outDir, 'creative.json');
  const creative = fs.existsSync(creativePath)
    ? JSON.parse(fs.readFileSync(creativePath, 'utf8'))
    : {};
  creative.lane = brief.lane || brief.creative_lane || 'B';
  creative.poster = {
    path: path.relative(ROOT, outPath),
    brief: path.relative(ROOT, briefPath),
    engine: 'compose-campaign-poster',
    layout: brief.layout || 'ritual',
    selected_form: brief.selected_form || null,
    selection_reason: brief.selection_reason || null,
    engagement_hooks: brief.engagement_hooks || null,
    brand_budget: brief.brand_budget || null,
    generated_at: new Date().toISOString(),
    headline: brief.headline || brief.punch_top,
    support: brief.support || brief.punch_bottom,
    sticker_caption: brief.sticker_caption,
    key_points: brief.key_points,
    concept_id: brief.concept_id,
  };
  fs.writeFileSync(creativePath, JSON.stringify(creative, null, 2) + '\n');

  console.log(
    `Poster → ${path.relative(ROOT, outPath)} [${brief.layout || 'ritual'}${
      brief.selected_form ? ` / ${brief.selected_form}` : ''
    }]`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

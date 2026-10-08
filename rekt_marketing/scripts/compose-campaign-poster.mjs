#!/usr/bin/env node
/**
 * Campaign poster compositor — Lane B + Lane C.
 *
 * Lane B layouts: ritual | culture-stamp | unlock-door | quote-blank | crew-receipts | streak-rail | board-pulse | culture-broadcast | spin-chamber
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

function buildUnlockDoorHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const stakeChip = brief.chip_secondary || brief.stake_chip || '1M $CEO';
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
      radial-gradient(ellipse 70% 55% at 50% 18%, rgba(77,191,191,0.22), transparent 58%),
      radial-gradient(ellipse 55% 45% at 8% 88%, rgba(245,197,24,0.14), transparent 55%),
      radial-gradient(ellipse 50% 40% at 95% 75%, rgba(232,48,122,0.12), transparent 50%),
      linear-gradient(180deg, #121820 0%, #0D0E1A 42%, #080910 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.09;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .edge {
    position: absolute; inset: 26px;
    border: 1px solid rgba(245,197,24,0.28);
    pointer-events: none;
  }
  .edge::after {
    content: ""; position: absolute; inset: 8px;
    border: 1px solid rgba(77,191,191,0.18);
  }
  .topbar {
    position: absolute; top: 52px; left: 56px; right: 56px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .chips { display: flex; gap: 10px; align-items: center; }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 9px 14px; border: 1px solid rgba(77,191,191,0.7);
    background: rgba(13,14,26,0.72); color: #4DBFBF;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 16px; letter-spacing: 0.2em; text-transform: uppercase;
  }
  .chip.gold { border-color: rgba(245,197,24,0.7); color: #F5C518; }
  .chip .pulse { width: 7px; height: 7px; border-radius: 50%; background: #E8307A; box-shadow: 0 0 0 3px rgba(232,48,122,0.22); }
  .brand-mark {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 16px; letter-spacing: 0.2em;
    color: rgba(245,245,240,0.5); text-transform: uppercase;
  }

  .door {
    position: absolute; left: 50%; top: 128px; transform: translateX(-50%);
    width: 780px; height: 620px;
  }
  .arch {
    position: absolute; inset: 0;
    border: 2px solid rgba(245,197,24,0.55);
    border-radius: 390px 390px 18px 18px / 220px 220px 18px 18px;
    background:
      radial-gradient(ellipse 80% 55% at 50% 28%, rgba(77,191,191,0.10), transparent 60%),
      linear-gradient(180deg, rgba(18,24,32,0.35) 0%, rgba(8,9,16,0.72) 100%);
    box-shadow:
      inset 0 0 0 10px rgba(13,14,26,0.55),
      0 0 48px rgba(77,191,191,0.12);
  }
  .arch::before {
    content: ""; position: absolute; inset: 14px;
    border: 1px solid rgba(245,197,24,0.18);
    border-radius: 370px 370px 10px 10px / 200px 200px 10px 10px;
    pointer-events: none;
  }
  .threshold {
    position: absolute; left: 10%; right: 10%; bottom: 0; height: 3px;
    background: linear-gradient(90deg, transparent, #4DBFBF, #F5C518, #4DBFBF, transparent);
  }
  .keyhole {
    position: absolute; left: 50%; bottom: 78px; transform: translateX(-50%);
    width: 28px; height: 44px; opacity: 0.85;
  }
  .keyhole .ring {
    width: 28px; height: 28px; border-radius: 50%;
    border: 3px solid rgba(245,197,24,0.75);
    background: rgba(13,14,26,0.9);
  }
  .keyhole .slot {
    width: 10px; height: 22px; margin: -4px auto 0;
    background: rgba(245,197,24,0.75);
    border-radius: 0 0 4px 4px;
  }

  .hero {
    position: absolute; left: 70px; right: 70px; top: 150px; text-align: center;
  }
  .kicker {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 18px; font-weight: 700; letter-spacing: 0.28em;
    color: #4DBFBF; text-transform: uppercase; margin-bottom: 14px;
  }
  .headline {
    font-family: "Avenir Next", "Futura", sans-serif;
    font-weight: 800; font-size: 78px; line-height: 0.92;
    letter-spacing: 0.02em; color: #F5C518;
    text-shadow: 0 0 42px rgba(245,197,24,0.22), 0 2px 0 rgba(0,0,0,0.35);
  }
  .support {
    margin-top: 18px;
    font-size: 26px; font-weight: 500; letter-spacing: 0.14em;
    color: rgba(245,245,240,0.82); text-transform: lowercase;
  }

  .steps {
    position: absolute; left: 90px; right: 90px; bottom: 140px;
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px;
  }
  .step {
    border: 1px solid rgba(77,191,191,0.35);
    background: rgba(8,9,16,0.7);
    padding: 16px 12px 14px; text-align: center;
  }
  .step .idx {
    display: block;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 14px; letter-spacing: 0.2em; color: #4DBFBF; margin-bottom: 8px;
  }
  .step .pt {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 26px; font-weight: 700; letter-spacing: 0.06em;
    text-transform: lowercase; color: rgba(245,245,240,0.9); line-height: 1.1;
  }

  .lower {
    position: absolute; left: 56px; right: 56px; bottom: 44px;
    display: flex; align-items: flex-end; justify-content: space-between;
  }
  .sticker-wrap {
    display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
    transform: rotate(-5deg);
  }
  .bubble {
    max-width: 200px; padding: 9px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 17px; letter-spacing: 0.02em; line-height: 1.15;
    border-radius: 3px; box-shadow: 4px 4px 0 #4DBFBF;
  }
  .sticker-wrap img {
    width: 300px; height: auto;
    border: 2px solid rgba(245,197,24,0.45);
    border-radius: 4px;
    background: #0a0b12;
    filter: drop-shadow(0 12px 20px rgba(0,0,0,0.55));
  }
  .brand-right {
    display: flex; flex-direction: column; align-items: flex-end; gap: 10px;
  }
  .brand-marks { display: flex; align-items: center; gap: 12px; }
  .badge { width: 110px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .glasses {
    width: 78px;
    filter: drop-shadow(0 6px 10px rgba(0,0,0,0.4));
    transform: rotate(8deg);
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
    <div class="edge"></div>
    <div class="topbar">
      <div class="chips">
        <div class="chip"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
        <div class="chip gold">${escapeHtml(stakeChip)}</div>
      </div>
      <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
    </div>
    <div class="door">
      <div class="arch"></div>
      <div class="threshold"></div>
      <div class="keyhole"><div class="ring"></div><div class="slot"></div></div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'UNLOCK THE BOARD')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
      </div>
      <div class="steps">
        ${points
          .map(
            (p, i) =>
              `<div class="step"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="pt">${escapeHtml(p)}</span></div>`,
          )
          .join('\n')}
      </div>
    </div>
    <div class="lower">
      <div class="sticker-wrap">
        ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
        <img src="${assetUrls.sticker}" alt="" />
      </div>
      <div class="brand-right">
        <div class="brand-marks">
          ${secondary}
          <img class="badge" src="${assetUrls.badge}" alt="" />
        </div>
        <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildQuoteBlankHtml(brief, assetUrls, w, h) {
  const blank = brief.blank_line || '_______________';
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
      radial-gradient(ellipse 80% 50% at 50% 0%, rgba(245,197,24,0.20), transparent 55%),
      radial-gradient(ellipse 55% 45% at 100% 100%, rgba(232,48,122,0.16), transparent 55%),
      radial-gradient(ellipse 45% 40% at 0% 80%, rgba(77,191,191,0.12), transparent 50%),
      linear-gradient(160deg, #14151f 0%, #0D0E1A 50%, #080910 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.09;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .frame {
    position: absolute; inset: 28px;
    border: 2px solid rgba(245,197,24,0.4);
    box-shadow: inset 0 0 0 1px rgba(232,48,122,0.12);
    pointer-events: none;
  }
  .topbar {
    position: absolute; top: 44px; left: 48px; right: 48px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 14px; border: 1px solid rgba(245,197,24,0.7);
    background: rgba(13,14,26,0.72); color: #F5C518;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 18px; letter-spacing: 0.2em; text-transform: uppercase;
  }
  .chip .pulse { width: 8px; height: 8px; border-radius: 50%; background: #E8307A; }
  .brand-mark {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 18px; letter-spacing: 0.2em;
    color: rgba(245,245,240,0.5); text-transform: uppercase;
  }
  .hero {
    position: absolute; left: 48px; right: 48px; top: 110px; bottom: 290px;
    text-align: center;
    display: flex; flex-direction: column; justify-content: center; align-items: center;
    gap: 0;
  }
  .kicker {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 24px; font-weight: 700; letter-spacing: 0.28em;
    color: #E8307A; text-transform: uppercase; margin-bottom: 12px;
  }
  .headline {
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-weight: 400; font-size: 88px; line-height: 0.96;
    letter-spacing: 0.01em; color: #F5F5F0;
    text-shadow: 3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000;
  }
  .blank {
    margin: 14px auto 0; max-width: 940px; width: 100%;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 76px; letter-spacing: 0.06em; color: #F5C518;
    border-bottom: 8px solid rgba(245,197,24,0.85);
    padding-bottom: 6px;
    text-shadow: 3px 3px 0 #000;
  }
  .support {
    margin-top: 16px;
    font-size: 38px; font-weight: 600; letter-spacing: 0.04em;
    color: rgba(245,245,240,0.82);
  }
  .prompt {
    margin-top: 14px;
    display: inline-block; padding: 14px 22px;
    border: 2px dashed rgba(232,48,122,0.75);
    color: #E8307A;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 30px; letter-spacing: 0.08em; text-transform: uppercase;
    transform: rotate(-2deg);
    background: rgba(13,14,26,0.5);
  }
  .lower {
    position: absolute; left: 40px; right: 40px; bottom: 34px;
    display: flex; align-items: flex-end; justify-content: space-between;
  }
  .sticker-wrap {
    display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
    transform: rotate(-4deg);
  }
  .bubble {
    max-width: 230px; padding: 10px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 18px; letter-spacing: 0.02em; line-height: 1.15;
    border-radius: 3px; box-shadow: 4px 4px 0 #E8307A;
  }
  .sticker-wrap img {
    width: 380px; height: auto;
    border: 2px solid rgba(245,197,24,0.45);
    border-radius: 4px;
    filter: drop-shadow(0 12px 20px rgba(0,0,0,0.55));
  }
  .brand-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
  .brand-marks { display: flex; align-items: center; gap: 12px; }
  .badge { width: 136px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .glasses { width: 86px; transform: rotate(8deg); filter: drop-shadow(0 6px 10px rgba(0,0,0,0.4)); }
  .footer {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 22px; letter-spacing: 0.18em;
    color: rgba(245,245,240,0.48); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="frame"></div>
    <div class="topbar">
      <div class="chip"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
      <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
    </div>
    <div class="hero">
      ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
      <div class="headline">${escapeHtml(brief.headline || 'THE ONES WHO MAKE IT')}</div>
      <div class="blank">${escapeHtml(blank)}</div>
      <div class="support">${escapeHtml(brief.support || '')}</div>
      ${brief.prompt_line ? `<div class="prompt">${escapeHtml(brief.prompt_line)}</div>` : ''}
    </div>
    <div class="lower">
      <div class="sticker-wrap">
        ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
        <img src="${assetUrls.sticker}" alt="" />
      </div>
      <div class="brand-right">
        <div class="brand-marks">
          ${secondary}
          <img class="badge" src="${assetUrls.badge}" alt="" />
        </div>
        <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildCrewReceiptsHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const stake = brief.stake_line || brief.chip_secondary || '1,000,000 $CEO';
  const stickerB = assetUrls.sticker_right || assetUrls.sticker_b || assetUrls.secondary_sticker;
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
      radial-gradient(ellipse 70% 45% at 20% 10%, rgba(245,197,24,0.22), transparent 55%),
      radial-gradient(ellipse 65% 50% at 90% 30%, rgba(232,48,122,0.22), transparent 55%),
      radial-gradient(ellipse 55% 40% at 50% 100%, rgba(77,191,191,0.14), transparent 55%),
      linear-gradient(195deg, #16101a 0%, #0D0E1A 48%, #080910 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: soft-light;
  }
  .bar-gold {
    position: absolute; left: 0; right: 0; top: 0; height: 10px;
    background: linear-gradient(90deg, #F5C518, #E8307A, #F5C518);
  }
  .bar-pink {
    position: absolute; left: 0; right: 0; bottom: 0; height: 10px;
    background: linear-gradient(90deg, #E8307A, #F5C518, #E8307A);
  }
  .frame {
    position: absolute; inset: 28px;
    border: 1px solid rgba(245,245,240,0.18);
    pointer-events: none;
  }
  .stack {
    position: absolute; inset: 34px 34px 26px;
    display: flex; flex-direction: column;
    justify-content: flex-start;
    gap: 12px;
  }
  .topbar {
    display: flex; align-items: center; justify-content: space-between; flex: 0 0 auto;
  }
  .chips { display: flex; gap: 10px; align-items: center; }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 14px; border: 1px solid rgba(245,197,24,0.7);
    background: rgba(13,14,26,0.72); color: #F5C518;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 18px; letter-spacing: 0.2em; text-transform: uppercase;
  }
  .chip.pink { border-color: rgba(232,48,122,0.7); color: #E8307A; }
  .chip .pulse { width: 8px; height: 8px; border-radius: 50%; background: #4DBFBF; }
  .brand-mark {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 18px; letter-spacing: 0.2em;
    color: rgba(245,245,240,0.5); text-transform: uppercase;
  }
  .hero { flex: 0 0 auto; text-align: center; }
  .kicker {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 20px; font-weight: 700; letter-spacing: 0.28em;
    color: #4DBFBF; text-transform: uppercase; margin-bottom: 4px;
  }
  .headline {
    font-family: "Avenir Next", "Futura", sans-serif;
    font-weight: 800; font-size: 94px; line-height: 0.88;
    letter-spacing: 0.01em; color: #F5C518;
    text-shadow: 0 0 40px rgba(245,197,24,0.22), 4px 4px 0 rgba(0,0,0,0.35);
  }
  .support {
    margin-top: 8px;
    font-size: 34px; font-weight: 500; letter-spacing: 0.05em;
    color: rgba(245,245,240,0.86);
  }
  .stake {
    margin: 10px auto 0; display: inline-block;
    padding: 12px 22px;
    border: 1px solid rgba(245,197,24,0.65);
    background: rgba(8,9,16,0.7);
    color: #F5C518;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 800; font-size: 34px; letter-spacing: 0.1em;
  }
  .points {
    flex: 0 0 auto;
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
  }
  .points .card {
    border: 1px solid rgba(245,245,240,0.16);
    background: rgba(8,9,16,0.62);
    padding: 14px 10px 12px; text-align: center;
  }
  .points .idx {
    display: block;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 15px; letter-spacing: 0.18em; color: #E8307A; margin-bottom: 4px;
  }
  .points .pt {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 30px; font-weight: 700; letter-spacing: 0.03em;
    text-transform: lowercase; color: rgba(245,245,240,0.9); line-height: 1.08;
  }
  .crew {
    flex: 1 1 auto;
    min-height: 0;
    display: grid; grid-template-columns: 1.15fr auto 1.15fr; gap: 10px;
    align-items: center;
    border: 1px solid rgba(245,245,240,0.14);
    background:
      radial-gradient(ellipse 50% 80% at 20% 50%, rgba(245,197,24,0.12), transparent 60%),
      radial-gradient(ellipse 50% 80% at 80% 50%, rgba(232,48,122,0.12), transparent 60%),
      rgba(8,9,16,0.45);
    padding: 12px;
  }
  .crew-face {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 8px; height: 100%; min-height: 0;
  }
  .crew-face img {
    width: min(340px, 100%); height: min(320px, 85%);
    object-fit: cover; object-position: center top;
    border: 2px solid rgba(245,197,24,0.35); border-radius: 4px;
    filter: drop-shadow(0 10px 18px rgba(0,0,0,0.5));
  }
  .crew-face.left img { transform: rotate(-3deg); }
  .crew-face.right img { transform: rotate(3deg); }
  .bubble {
    flex: 0 0 auto;
    max-width: 210px; padding: 9px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, "Arial Black", sans-serif;
    font-size: 17px; letter-spacing: 0.02em; line-height: 1.15;
    border-radius: 3px; box-shadow: 3px 3px 0 #E8307A; text-align: center;
  }
  .crew-mid {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 10px; padding: 0 4px;
  }
  .crew-mid .badge { width: 150px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .crew-mid .closing {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 20px; font-weight: 700; letter-spacing: 0.1em;
    color: #4DBFBF; text-transform: uppercase; text-align: center; max-width: 150px;
  }
  .brand-rail {
    flex: 0 0 auto;
    display: flex; align-items: center; justify-content: space-between;
  }
  .brand-left { display: flex; align-items: center; gap: 12px; }
  .glasses { width: 78px; transform: rotate(-8deg); }
  .footer {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-size: 22px; letter-spacing: 0.18em;
    color: rgba(245,245,240,0.48); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="bar-gold"></div>
    <div class="bar-pink"></div>
    <div class="frame"></div>
    <div class="stack">
      <div class="topbar">
        <div class="chips">
          <div class="chip"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
          ${brief.chip_secondary && !brief.stake_line ? `<div class="chip pink">${escapeHtml(brief.chip_secondary)}</div>` : ''}
        </div>
        <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      </div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'BRING THE CREW')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
        <div class="stake">${escapeHtml(stake)}</div>
      </div>
      <div class="points">
        ${points
          .map(
            (p, i) =>
              `<div class="card"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="pt">${escapeHtml(p)}</span></div>`,
          )
          .join('\n')}
      </div>
      <div class="crew">
        <div class="crew-face left">
          ${brief.sticker_caption_left || brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption_left || brief.sticker_caption)}</div>` : ''}
          <img src="${assetUrls.sticker}" alt="" />
        </div>
        <div class="crew-mid">
          <img class="badge" src="${assetUrls.badge}" alt="" />
          <div class="closing">${escapeHtml(brief.closing_line || 'keep the receipts')}</div>
        </div>
        <div class="crew-face right">
          ${brief.sticker_caption_right ? `<div class="bubble">${escapeHtml(brief.sticker_caption_right)}</div>` : ''}
          <img src="${stickerB || assetUrls.sticker}" alt="" />
        </div>
      </div>
      <div class="brand-rail">
        <div class="brand-left">${secondary}</div>
        <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildStreakRailHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const days = brief.streak_marks || ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];
  const stake = brief.chip_secondary || '1M $CEO';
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
      radial-gradient(ellipse 75% 45% at 50% 0%, rgba(77,191,191,0.22), transparent 55%),
      radial-gradient(ellipse 55% 40% at 100% 80%, rgba(245,197,24,0.14), transparent 55%),
      linear-gradient(170deg, #121820 0%, #0D0E1A 48%, #080910 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.09;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .edge { position: absolute; inset: 24px; border: 1px solid rgba(77,191,191,0.35); pointer-events: none; }
  .stack {
    position: absolute; inset: 40px 40px 32px;
    display: flex; flex-direction: column; gap: 14px;
  }
  .topbar { display: flex; justify-content: space-between; align-items: center; flex: 0 0 auto; }
  .chips { display: flex; gap: 10px; }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 14px; border: 1px solid rgba(77,191,191,0.7);
    background: rgba(13,14,26,0.72); color: #4DBFBF;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 18px; letter-spacing: 0.2em; text-transform: uppercase;
  }
  .chip.gold { border-color: rgba(245,197,24,0.7); color: #F5C518; }
  .chip .pulse { width: 8px; height: 8px; border-radius: 50%; background: #E8307A; }
  .brand-mark {
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 700; font-size: 18px;
    letter-spacing: 0.2em; color: rgba(245,245,240,0.5); text-transform: uppercase;
  }
  .hero { flex: 0 0 auto; text-align: center; }
  .kicker {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 20px; font-weight: 700;
    letter-spacing: 0.28em; color: #4DBFBF; text-transform: uppercase; margin-bottom: 8px;
  }
  .headline {
    font-family: "Avenir Next", "Futura", sans-serif; font-weight: 800; font-size: 92px;
    line-height: 0.9; letter-spacing: 0.01em; color: #F5C518;
    text-shadow: 0 0 36px rgba(245,197,24,0.2), 3px 3px 0 rgba(0,0,0,0.35);
  }
  .support {
    margin-top: 12px; font-size: 34px; font-weight: 500; letter-spacing: 0.04em;
    color: rgba(245,245,240,0.86);
  }
  .rail {
    flex: 0 0 auto; margin-top: 4px;
    display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px;
    padding: 14px 12px; border: 1px solid rgba(77,191,191,0.35);
    background: rgba(8,9,16,0.65);
  }
  .mark {
    text-align: center; padding: 12px 4px;
    border: 1px solid rgba(245,245,240,0.14);
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 800;
    font-size: 22px; letter-spacing: 0.08em; color: #4DBFBF;
  }
  .mark.on {
    border-color: rgba(245,197,24,0.7); color: #F5C518;
    background: rgba(245,197,24,0.08); box-shadow: inset 0 0 0 1px rgba(245,197,24,0.2);
  }
  .points {
    flex: 0 0 auto;
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
  }
  .points .card {
    border: 1px solid rgba(245,245,240,0.16); background: rgba(8,9,16,0.62);
    padding: 16px 10px; text-align: center;
  }
  .points .idx {
    display: block; font-family: "Avenir Next Condensed", sans-serif;
    font-size: 15px; letter-spacing: 0.18em; color: #E8307A; margin-bottom: 6px;
  }
  .points .pt {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 28px; font-weight: 700;
    letter-spacing: 0.03em; text-transform: lowercase; color: rgba(245,245,240,0.9);
  }
  .lower {
    flex: 1 1 auto; min-height: 280px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 20px; padding: 16px 18px;
    border: 1px solid rgba(245,245,240,0.14); background: rgba(8,9,16,0.4);
  }
  .sticker-wrap {
    display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
    transform: rotate(-4deg);
  }
  .bubble {
    padding: 10px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, sans-serif; font-size: 18px;
    box-shadow: 4px 4px 0 #4DBFBF; max-width: 220px;
  }
  .sticker-wrap img {
    width: 380px; height: auto; max-height: 320px; object-fit: contain;
    border: 2px solid rgba(77,191,191,0.4); border-radius: 4px;
    filter: drop-shadow(0 12px 18px rgba(0,0,0,0.5));
  }
  .brand-right { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 12px; }
  .brand-marks { display: flex; align-items: center; gap: 14px; }
  .badge { width: 150px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .glasses { width: 90px; transform: rotate(8deg); }
  .footer {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 22px; letter-spacing: 0.18em;
    color: rgba(245,245,240,0.48); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="edge"></div>
    <div class="stack">
      <div class="topbar">
        <div class="chips">
          <div class="chip"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
          <div class="chip gold">${escapeHtml(stake)}</div>
        </div>
        <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      </div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'KEEP THE STREAK')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
      </div>
      <div class="rail">
        ${days
          .map(
            (d, i) =>
              `<div class="mark${i < (brief.streak_lit || 7) ? ' on' : ''}">${escapeHtml(d)}</div>`,
          )
          .join('\n')}
      </div>
      <div class="points">
        ${points
          .map(
            (p, i) =>
              `<div class="card"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="pt">${escapeHtml(p)}</span></div>`,
          )
          .join('\n')}
      </div>
      <div class="lower">
        <div class="sticker-wrap">
          ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
          <img src="${assetUrls.sticker}" alt="" />
        </div>
        <div class="brand-right">
          <div class="brand-marks">
            ${secondary}
            <img class="badge" src="${assetUrls.badge}" alt="" />
          </div>
          <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildBoardPulseHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const stake = brief.chip_secondary || '1M $CEO';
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
      radial-gradient(circle 280px at 78% 28%, rgba(232,48,122,0.28), transparent 60%),
      radial-gradient(circle 220px at 18% 70%, rgba(245,197,24,0.16), transparent 55%),
      linear-gradient(205deg, #16101a 0%, #0D0E1A 50%, #080910 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: soft-light;
  }
  .rings {
    position: absolute; right: 40px; top: 120px; width: 360px; height: 360px; pointer-events: none;
  }
  .rings span {
    position: absolute; inset: 0; border-radius: 50%;
    border: 2px solid rgba(232,48,122,0.35);
  }
  .rings span:nth-child(2) { inset: 36px; border-color: rgba(232,48,122,0.28); }
  .rings span:nth-child(3) { inset: 72px; border-color: rgba(245,197,24,0.35); }
  .rings span:nth-child(4) {
    inset: 120px; background: rgba(232,48,122,0.85);
    box-shadow: 0 0 30px rgba(232,48,122,0.55);
  }
  .frame {
    position: absolute; inset: 24px;
    border: 2px solid rgba(232,48,122,0.4);
    box-shadow: inset 0 0 0 1px rgba(245,197,24,0.12);
    pointer-events: none;
  }
  .stack {
    position: absolute; inset: 40px 40px 32px;
    display: flex; flex-direction: column; gap: 12px; z-index: 2;
  }
  .topbar { display: flex; justify-content: space-between; align-items: center; flex: 0 0 auto; }
  .chips { display: flex; gap: 10px; }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 14px; border: 1px solid rgba(232,48,122,0.7);
    background: rgba(13,14,26,0.72); color: #E8307A;
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 700;
    font-size: 18px; letter-spacing: 0.2em; text-transform: uppercase;
  }
  .chip.gold { border-color: rgba(245,197,24,0.7); color: #F5C518; }
  .chip .pulse { width: 8px; height: 8px; border-radius: 50%; background: #4DBFBF; }
  .brand-mark {
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 700; font-size: 18px;
    letter-spacing: 0.2em; color: rgba(245,245,240,0.5); text-transform: uppercase;
  }
  .hero { flex: 0 0 auto; max-width: 720px; }
  .kicker {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 20px; font-weight: 700;
    letter-spacing: 0.28em; color: #4DBFBF; text-transform: uppercase; margin-bottom: 8px;
  }
  .headline {
    font-family: "Avenir Next", "Futura", sans-serif; font-weight: 800; font-size: 86px;
    line-height: 0.9; letter-spacing: 0.01em; color: #E8307A;
    text-shadow: 0 0 40px rgba(232,48,122,0.28), 4px 4px 0 rgba(0,0,0,0.35);
  }
  .support {
    margin-top: 12px; font-size: 34px; font-weight: 500; letter-spacing: 0.04em;
    color: rgba(245,245,240,0.88);
  }
  .points {
    flex: 0 0 auto;
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
    max-width: 760px;
  }
  .points .card {
    border: 1px solid rgba(245,245,240,0.16); background: rgba(8,9,16,0.7);
    padding: 16px 10px; text-align: center;
  }
  .points .idx {
    display: block; font-family: "Avenir Next Condensed", sans-serif;
    font-size: 15px; letter-spacing: 0.18em; color: #F5C518; margin-bottom: 6px;
  }
  .points .pt {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 28px; font-weight: 700;
    letter-spacing: 0.03em; text-transform: lowercase; color: rgba(245,245,240,0.9);
  }
  .lower {
    flex: 1 1 auto; min-height: 280px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 20px; padding: 16px 18px; margin-top: 4px;
    border: 1px solid rgba(245,245,240,0.14); background: rgba(8,9,16,0.45);
  }
  .sticker-wrap {
    display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
    transform: rotate(-4deg);
  }
  .bubble {
    padding: 10px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, sans-serif; font-size: 18px;
    box-shadow: 4px 4px 0 #E8307A; max-width: 220px;
  }
  .sticker-wrap img {
    width: 380px; height: auto; max-height: 320px; object-fit: contain;
    border: 2px solid rgba(245,197,24,0.4); border-radius: 4px;
    filter: drop-shadow(0 12px 18px rgba(0,0,0,0.5));
  }
  .brand-right { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 12px; }
  .brand-marks { display: flex; align-items: center; gap: 14px; }
  .badge { width: 150px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .glasses { width: 90px; transform: rotate(8deg); }
  .footer {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 22px; letter-spacing: 0.18em;
    color: rgba(245,245,240,0.48); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="rings"><span></span><span></span><span></span><span></span></div>
    <div class="frame"></div>
    <div class="stack">
      <div class="topbar">
        <div class="chips">
          <div class="chip"><span class="pulse"></span>${escapeHtml(brief.chip || 'SEASON 1')}</div>
          <div class="chip gold">${escapeHtml(stake)}</div>
        </div>
        <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      </div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'BOARD STILL LIVE')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
      </div>
      <div class="points">
        ${points
          .map(
            (p, i) =>
              `<div class="card"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="pt">${escapeHtml(p)}</span></div>`,
          )
          .join('\n')}
      </div>
      <div class="lower">
        <div class="sticker-wrap">
          ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
          <img src="${assetUrls.sticker}" alt="" />
        </div>
        <div class="brand-right">
          <div class="brand-marks">
            ${secondary}
            <img class="badge" src="${assetUrls.badge}" alt="" />
          </div>
          <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildCultureBroadcastHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const stake = brief.chip_secondary || '1M $CEO';
  const ticker = brief.ticker_lines || ['X', 'MISSION', 'SHIP', 'AGAIN'];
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
      linear-gradient(105deg, rgba(232,48,122,0.18) 0%, transparent 42%),
      radial-gradient(ellipse 60% 50% at 80% 20%, rgba(245,197,24,0.12), transparent 55%),
      linear-gradient(165deg, #14121c 0%, #0D0E1A 55%, #07080f 100%);
    color: #F5F5F0; font-family: "Avenir Next", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.08;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .ticker-col {
    position: absolute; left: 0; top: 0; bottom: 0; width: 72px;
    background: rgba(232,48,122,0.92);
    display: flex; flex-direction: column; justify-content: center; gap: 18px;
    align-items: center; padding: 24px 0;
    box-shadow: 8px 0 24px rgba(0,0,0,0.35);
  }
  .ticker-col span {
    writing-mode: vertical-rl; transform: rotate(180deg);
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 800;
    font-size: 22px; letter-spacing: 0.35em; color: #0D0E1A;
  }
  .stack {
    position: absolute; inset: 28px 28px 24px 88px;
    display: flex; flex-direction: column; gap: 12px;
  }
  .topbar { display: flex; justify-content: space-between; align-items: center; flex: 0 0 auto; }
  .chips { display: flex; gap: 10px; }
  .chip {
    padding: 9px 13px; border: 1px solid rgba(245,197,24,0.65);
    background: rgba(13,14,26,0.75); color: #F5C518;
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 700;
    font-size: 17px; letter-spacing: 0.18em; text-transform: uppercase;
  }
  .chip.teal { border-color: rgba(77,191,191,0.65); color: #4DBFBF; }
  .brand-mark {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 17px; font-weight: 700;
    letter-spacing: 0.2em; color: rgba(245,245,240,0.45); text-transform: uppercase;
  }
  .hero { flex: 0 0 auto; }
  .kicker {
    font-size: 19px; font-weight: 700; letter-spacing: 0.26em; color: #E8307A;
    text-transform: uppercase; margin-bottom: 6px;
  }
  .headline {
    font-family: "Avenir Next", sans-serif; font-weight: 800; font-size: 86px;
    line-height: 0.92; letter-spacing: -0.01em; color: #F5F5F0;
    text-shadow: 4px 4px 0 rgba(232,48,122,0.35);
  }
  .support { margin-top: 10px; font-size: 32px; font-weight: 500; color: rgba(245,245,240,0.82); }
  .hook-line {
    margin-top: 8px; font-family: "ImpactLocal", Impact, sans-serif;
    font-size: 26px; color: #4DBFBF; letter-spacing: 0.04em;
  }
  .points {
    flex: 0 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  }
  .points .card {
    border: 1px solid rgba(245,245,240,0.14); background: rgba(8,9,16,0.55);
    padding: 14px 8px; text-align: center;
  }
  .points .idx {
    display: block; font-size: 14px; letter-spacing: 0.2em; color: #E8307A; margin-bottom: 4px;
  }
  .points .pt {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 26px; font-weight: 700;
    text-transform: lowercase; color: rgba(245,245,240,0.92);
  }
  .lower {
    flex: 1 1 auto; min-height: 300px;
    display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 14px; align-items: stretch;
    border: 1px solid rgba(245,245,240,0.12); background: rgba(8,9,16,0.42);
    padding: 14px;
  }
  .mission-copy {
    display: flex; flex-direction: column; justify-content: space-between; padding: 8px 12px;
  }
  .mission-copy .label {
    font-size: 13px; letter-spacing: 0.22em; color: #4DBFBF; text-transform: uppercase; font-weight: 700;
  }
  .mission-copy .lines { display: flex; flex-direction: column; gap: 6px; }
  .mission-copy .lines span {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 44px; font-weight: 800;
    line-height: 0.95; text-transform: lowercase;
  }
  .mission-copy .lines span:nth-child(2) { color: #F5C518; }
  .sticker-wrap {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    transform: rotate(2deg);
  }
  .bubble {
    padding: 10px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, sans-serif; font-size: 19px;
    box-shadow: 4px 4px 0 #E8307A; max-width: 260px; text-align: center;
  }
  .sticker-wrap img {
    width: 100%; max-width: 420px; max-height: 340px; object-fit: contain;
    filter: drop-shadow(0 14px 22px rgba(0,0,0,0.55));
    border-radius: 4px;
  }
  .brand-rail {
    flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between;
  }
  .badge { width: 120px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5)); }
  .glasses { width: 78px; }
  .footer {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 21px; letter-spacing: 0.16em;
    color: rgba(245,245,240,0.45); text-transform: lowercase;
  }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="ticker-col">
      ${ticker.map((t) => `<span>${escapeHtml(t)}</span>`).join('\n')}
    </div>
    <div class="stack">
      <div class="topbar">
        <div class="chips">
          <div class="chip">${escapeHtml(brief.chip || 'SEASON 1')}</div>
          <div class="chip teal">${escapeHtml(stake)}</div>
        </div>
        <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      </div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'SHIP CULTURE')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
        ${brief.hook_line ? `<div class="hook-line">${escapeHtml(brief.hook_line)}</div>` : ''}
      </div>
      <div class="points">
        ${points
          .map(
            (p, i) =>
              `<div class="card"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="pt">${escapeHtml(p)}</span></div>`,
          )
          .join('\n')}
      </div>
      <div class="lower">
        <div class="mission-copy">
          <div class="label">${escapeHtml(brief.mission_label || 'daily x mission')}</div>
          <div class="lines">
            ${(brief.mission_lines || ['post', 'tag', 'receipt']).map((line) => `<span>${escapeHtml(line)}</span>`).join('\n')}
          </div>
          <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
        </div>
        <div class="sticker-wrap">
          ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
          <img src="${assetUrls.sticker}" alt="" />
        </div>
      </div>
      <div class="brand-rail">
        <img class="badge" src="${assetUrls.badge}" alt="" />
        ${secondary}
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildSpinChamberHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  const segments = (brief.spin_segments || ['check-in', 'mission', 'quote', 'crew', 'board', 'rest']).slice(0, 6);
  const stake = brief.chip_secondary || '1M $CEO';
  const lit = brief.spin_highlight ?? 2;
  const secondary = assetUrls.secondary
    ? `<img class="glasses" src="${assetUrls.secondary}" alt="" />`
    : '';

  const segHtml = segments
    .map(
      (s, i) => {
        const angle = i * 60;
        return `<div class="seg seg-${i}${i === lit ? ' on' : ''}" style="--a:${angle}deg"><span>${escapeHtml(s)}</span></div>`;
      },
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
    position: relative; width: ${w}px; height: ${h}px; overflow: hidden;
    background:
      radial-gradient(circle at 70% 45%, rgba(77,191,191,0.2), transparent 50%),
      radial-gradient(circle at 20% 80%, rgba(245,197,24,0.12), transparent 45%),
      linear-gradient(180deg, #10131a 0%, #0D0E1A 100%);
    color: #F5F5F0; font-family: "Avenir Next", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.07;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .stack {
    position: absolute; inset: 32px 36px 28px;
    display: flex; flex-direction: column; gap: 12px;
  }
  .topbar { display: flex; justify-content: space-between; align-items: center; }
  .chips { display: flex; gap: 10px; }
  .chip {
    padding: 9px 12px; border: 1px solid rgba(77,191,191,0.6);
    color: #4DBFBF; font-family: "Avenir Next Condensed", sans-serif;
    font-weight: 700; font-size: 16px; letter-spacing: 0.18em; text-transform: uppercase;
    background: rgba(8,9,16,0.65);
  }
  .chip.gold { border-color: rgba(245,197,24,0.65); color: #F5C518; }
  .brand-mark {
    font-size: 17px; letter-spacing: 0.2em; color: rgba(245,245,240,0.45);
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 700; text-transform: uppercase;
  }
  .hero { text-align: left; }
  .kicker { font-size: 18px; letter-spacing: 0.28em; color: #4DBFBF; font-weight: 700; text-transform: uppercase; }
  .headline {
    font-size: 88px; font-weight: 800; line-height: 0.9; color: #F5C518;
    text-shadow: 0 0 28px rgba(245,197,24,0.18);
  }
  .support { font-size: 30px; margin-top: 8px; color: rgba(245,245,240,0.85); }
  .main {
    flex: 1 1 auto; min-height: 320px;
    display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: center;
    border: 1px solid rgba(245,245,240,0.12); background: rgba(8,9,16,0.45); padding: 16px;
  }
  .sticker-wrap {
    display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
    transform: rotate(-3deg);
  }
  .bubble {
    padding: 10px 12px; background: #F5F5F0; color: #0D0E1A;
    font-family: "ImpactLocal", Impact, sans-serif; font-size: 18px;
    box-shadow: 4px 4px 0 #4DBFBF;
  }
  .sticker-wrap img {
    width: 100%; max-width: 440px; max-height: 360px; object-fit: contain;
    filter: drop-shadow(0 12px 20px rgba(0,0,0,0.5));
  }
  .wheel-wrap {
    position: relative; width: 320px; height: 320px; margin: 0 auto;
  }
  .wheel {
    position: absolute; inset: 0; border-radius: 50%;
    border: 3px solid rgba(245,197,24,0.55);
    background: conic-gradient(from -90deg,
      rgba(232,48,122,0.35) 0deg 60deg,
      rgba(13,14,26,0.85) 60deg 120deg,
      rgba(77,191,191,0.35) 120deg 180deg,
      rgba(13,14,26,0.85) 180deg 240deg,
      rgba(245,197,24,0.28) 240deg 300deg,
      rgba(13,14,26,0.85) 300deg 360deg);
    box-shadow: inset 0 0 0 8px rgba(8,9,16,0.9), 0 0 40px rgba(77,191,191,0.15);
  }
  .wheel-hub {
    position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
    width: 72px; height: 72px; border-radius: 50%;
    background: #0D0E1A; border: 2px solid #E8307A;
    display: flex; align-items: center; justify-content: center;
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 800;
    font-size: 15px; letter-spacing: 0.12em; color: #F5C518;
  }
  .seg {
    position: absolute; left: 50%; top: 50%; width: 50%; height: 2px;
    transform-origin: 0 50%; transform: rotate(var(--a));
    pointer-events: none;
  }
  .seg span {
    position: absolute; right: 18px; top: -14px;
    font-family: "Avenir Next Condensed", sans-serif; font-size: 15px; font-weight: 700;
    letter-spacing: 0.06em; text-transform: lowercase; color: rgba(245,245,240,0.75);
    transform: rotate(calc(-1 * var(--a)));
  }
  .seg.on span { color: #F5C518; font-size: 17px; }
  .pointer {
    position: absolute; top: -6px; left: 50%; transform: translateX(-50%);
    width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent;
    border-bottom: 22px solid #E8307A;
  }
  .points {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  }
  .points .card {
    border: 1px solid rgba(245,245,240,0.12); padding: 12px 6px; text-align: center;
    background: rgba(8,9,16,0.5);
  }
  .points .pt {
    font-family: "Avenir Next Condensed", sans-serif; font-size: 24px; font-weight: 700;
    text-transform: lowercase;
  }
  .brand-rail { display: flex; align-items: center; justify-content: space-between; }
  .badge { width: 110px; }
  .footer { font-size: 20px; letter-spacing: 0.16em; color: rgba(245,245,240,0.42); text-transform: lowercase; }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="stack">
      <div class="topbar">
        <div class="chips">
          <div class="chip">${escapeHtml(brief.chip || 'SEASON 1')}</div>
          <div class="chip gold">${escapeHtml(stake)}</div>
        </div>
        <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      </div>
      <div class="hero">
        ${brief.kicker ? `<div class="kicker">${escapeHtml(brief.kicker)}</div>` : ''}
        <div class="headline">${escapeHtml(brief.headline || 'SPIN THE DAY')}</div>
        <div class="support">${escapeHtml(brief.support || '')}</div>
      </div>
      <div class="main">
        <div class="sticker-wrap">
          ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
          <img src="${assetUrls.sticker}" alt="" />
        </div>
        <div class="wheel-wrap">
          <div class="pointer"></div>
          <div class="wheel"></div>
          ${segHtml}
          <div class="wheel-hub">${escapeHtml(brief.spin_hub || 'TODAY')}</div>
        </div>
      </div>
      <div class="points">
        ${points
          .map((p) => `<div class="card"><span class="pt">${escapeHtml(p)}</span></div>`)
          .join('\n')}
      </div>
      <div class="brand-rail">
        <div style="display:flex;align-items:center;gap:12px;">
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
  if (layout === 'unlock-door') return buildUnlockDoorHtml(brief, assetUrls, w, h);
  if (layout === 'quote-blank') return buildQuoteBlankHtml(brief, assetUrls, w, h);
  if (layout === 'crew-receipts') return buildCrewReceiptsHtml(brief, assetUrls, w, h);
  if (layout === 'streak-rail') return buildStreakRailHtml(brief, assetUrls, w, h);
  if (layout === 'board-pulse') return buildBoardPulseHtml(brief, assetUrls, w, h);
  if (layout === 'culture-broadcast') return buildCultureBroadcastHtml(brief, assetUrls, w, h);
  if (layout === 'spin-chamber') return buildSpinChamberHtml(brief, assetUrls, w, h);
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
    'sticker_b',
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
  if ([
    'ritual',
    'culture-stamp',
    'unlock-door',
    'quote-blank',
    'crew-receipts',
    'streak-rail',
    'board-pulse',
    'culture-broadcast',
    'spin-chamber',
    'poster-led',
    'receipt-ticket',
    'evidence-board',
    'meme-led-frame',
  ].includes(layout)) {
    if (!assetUrls.sticker && !assetUrls.meme) {
      console.error('Missing brief.assets.sticker (or meme)');
      process.exit(1);
    }
  }
  if (layout === 'crew-receipts' && !assetUrls.sticker_right && !assetUrls.sticker_b) {
    console.error('Missing brief.assets.sticker_right (second crew face) for crew-receipts');
    process.exit(1);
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

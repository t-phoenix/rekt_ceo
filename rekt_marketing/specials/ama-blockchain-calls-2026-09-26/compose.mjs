#!/usr/bin/env node
/**
 * One-off AMA banner — Blockchain Calls × Rekt CEO.
 * Separate from weekly campaign packages.
 */
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(dir, 'assets');
const rekt = `file://${path.join(assets, 'rekt-logo.png')}`;
const bcc = `file://${path.join(assets, 'blockchain-calls-logo.jpg')}`;
const out = path.join(dir, 'ama-banner.png');
const htmlPath = path.join(dir, '.ama-artboard.html');

const w = 1920;
const h = 1080;

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
  .board {
    position: relative; width: ${w}px; height: ${h}px; overflow: hidden;
    background:
      radial-gradient(ellipse 55% 70% at 12% 110%, rgba(232,48,122,0.16), transparent 55%),
      radial-gradient(ellipse 40% 50% at 92% -10%, rgba(77,191,191,0.18), transparent 50%),
      linear-gradient(165deg, #16182a 0%, #0D0E1A 48%, #07080f 100%);
    color: #F5F5F0;
    font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.07;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .frame { position: absolute; inset: 28px; border: 1px solid rgba(245,197,24,0.35); pointer-events: none; }
  .stack {
    position: absolute; inset: 52px 64px 48px;
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 28px;
  }
  .top {
    display: flex; justify-content: space-between; align-items: center;
  }
  .chip {
    display: inline-flex; align-items: center; gap: 10px;
    padding: 10px 16px;
    border: 1px solid rgba(232,48,122,0.75);
    color: #E8307A;
    font-family: "Avenir Next Condensed", "DIN Condensed", "Avenir Next", sans-serif;
    font-weight: 700; font-size: 22px; letter-spacing: 0.28em;
  }
  .chip .dot { width: 10px; height: 10px; border-radius: 50%; background: #E8307A; }
  .kicker {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 22px; letter-spacing: 0.32em;
    color: #4DBFBF;
  }
  .main {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 48px;
    align-items: center;
    min-height: 0;
  }
  .headline {
    font-weight: 800;
    font-size: 210px;
    line-height: 0.82;
    letter-spacing: -0.03em;
    color: #F5F5F0;
  }
  .headline span { color: #F5C518; }
  .rule {
    width: 180px; height: 6px; background: #F5C518; margin: 22px 0 20px;
  }
  .sub {
    font-size: 42px; font-weight: 600; letter-spacing: 0.01em; line-height: 1.15;
  }
  .idea {
    margin-top: 14px;
    font-size: 26px; font-weight: 500; letter-spacing: 0.04em;
    color: rgba(245,245,240,0.72);
    max-width: 640px;
  }
  .partners {
    display: flex; flex-direction: column; align-items: center; gap: 18px;
    padding: 28px 24px;
    border: 1px solid rgba(245,245,240,0.14);
    background: rgba(8,9,16,0.45);
  }
  .featuring {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 18px; letter-spacing: 0.42em; font-weight: 700;
    color: rgba(245,245,240,0.5);
  }
  .marks {
    display: flex; align-items: center; justify-content: center; gap: 18px;
  }
  .mark {
    width: 220px; height: 220px;
    border-radius: 50%;
    overflow: hidden;
    background: #0a0b14;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 16px 40px rgba(0,0,0,0.45);
  }
  .mark img { width: 100%; height: 100%; object-fit: cover; }
  .mark.rekt {
    background: radial-gradient(circle at 50% 45%, #1a1408, #0D0E1A 72%);
  }
  .mark.rekt img { width: 92%; height: 92%; object-fit: contain; }
  .times {
    font-weight: 300; font-size: 56px; color: #F5C518; line-height: 1;
  }
  .roles {
    width: 100%;
    display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
  }
  .role {
    text-align: center; padding: 12px 8px;
    border-top: 1px solid rgba(245,245,240,0.12);
  }
  .role .who {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 16px; letter-spacing: 0.28em; font-weight: 700;
    color: #4DBFBF; margin-bottom: 4px;
  }
  .role .name { font-size: 28px; font-weight: 700; }
  .ticket {
    display: grid;
    grid-template-columns: 1.2fr 1fr 1.6fr;
    border: 1px solid rgba(245,197,24,0.45);
    background: rgba(245,197,24,0.06);
  }
  .cell { padding: 18px 28px; }
  .cell + .cell { border-left: 1px solid rgba(245,197,24,0.28); }
  .cell .lbl {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 16px; letter-spacing: 0.28em; font-weight: 700;
    color: #F5C518; margin-bottom: 6px;
  }
  .cell .val { font-size: 30px; font-weight: 650; letter-spacing: 0.01em; }
  .cell .val.sm { font-size: 26px; letter-spacing: 0.01em; }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="frame"></div>
    <div class="stack">
      <div class="top">
        <div class="chip"><span class="dot"></span>LIVE AMA</div>
        <div class="kicker">PROJECT VOICE</div>
      </div>
      <div class="main">
        <div>
          <div class="headline">A<span>M</span>A</div>
          <div class="rule"></div>
          <div class="sub">Ask me anything.</div>
          <div class="idea">Memes into movements. Degens into CEOs.</div>
        </div>
        <div class="partners">
          <div class="featuring">THE BLOCKCHAIN CALLS × REKT CEO</div>
          <div class="marks">
            <div class="mark"><img src="${bcc}" alt="" /></div>
            <div class="times">×</div>
            <div class="mark rekt"><img src="${rekt}" alt="" /></div>
          </div>
          <div class="roles">
            <div class="role"><div class="who">HOST</div><div class="name">Federico</div></div>
            <div class="role"><div class="who">GUEST</div><div class="name">Rekt CEO</div></div>
          </div>
        </div>
      </div>
      <div class="ticket">
        <div class="cell"><div class="lbl">DATE</div><div class="val">Sat 26 Sep 2026</div></div>
        <div class="cell"><div class="lbl">TIME</div><div class="val">4:00 PM EST</div></div>
        <div class="cell"><div class="lbl">VENUE</div><div class="val sm">t.me/TheBlockChainCallss</div></div>
      </div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(htmlPath, html);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h, deviceScaleFactor: 2 } });
await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
await page.locator('#board').screenshot({ path: out, type: 'png' });
await browser.close();
fs.unlinkSync(htmlPath);
console.log(out);

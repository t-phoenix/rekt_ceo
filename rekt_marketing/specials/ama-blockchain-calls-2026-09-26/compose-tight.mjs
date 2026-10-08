#!/usr/bin/env node
/** Packed AMA banner — keyword board, big type, no clip. */
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(dir, 'assets');
const rekt = `file://${path.join(assets, 'rekt-logo.png')}`;
const bcc = `file://${path.join(assets, 'blockchain-calls-logo.jpg')}`;
const out = path.join(dir, 'ama-banner-tight.png');
const htmlPath = path.join(dir, '.ama-tight.html');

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
      radial-gradient(ellipse 50% 60% at 8% 100%, rgba(232,48,122,0.14), transparent 55%),
      radial-gradient(ellipse 40% 45% at 100% 0%, rgba(77,191,191,0.14), transparent 50%),
      linear-gradient(165deg, #16182a 0%, #0D0E1A 50%, #07080f 100%);
    color: #F5F5F0;
    font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.07;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .frame { position: absolute; inset: 18px; border: 1px solid rgba(245,197,24,0.35); pointer-events: none; }
  .stack {
    position: absolute; inset: 36px 40px 32px;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto auto;
    gap: 18px;
    align-content: stretch;
  }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .chip {
    display: inline-flex; align-items: center; gap: 12px;
    padding: 12px 18px;
    border: 1px solid rgba(232,48,122,0.8);
    color: #E8307A;
    font-family: "Avenir Next Condensed", "DIN Condensed", "Avenir Next", sans-serif;
    font-weight: 700; font-size: 26px; letter-spacing: 0.22em;
  }
  .chip .dot { width: 12px; height: 12px; border-radius: 50%; background: #E8307A; }
  .kicker {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 26px; letter-spacing: 0.28em; color: #4DBFBF;
  }
  .main {
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: 22px;
    align-items: stretch;
  }
  .left {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 16px;
    padding: 8px 8px 8px 4px;
  }
  .headline {
    font-weight: 800;
    font-size: 210px;
    line-height: 0.82;
    letter-spacing: -0.04em;
    color: #F5F5F0;
  }
  .headline em {
    font-style: normal;
    color: #F5C518;
  }
  .ask {
    font-size: 52px;
    font-weight: 750;
    letter-spacing: 0.01em;
    line-height: 1;
    padding-bottom: 4px;
    border-bottom: 6px solid #F5C518;
    width: fit-content;
    max-width: 100%;
  }
  .keys {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
  }
  .key {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 28px 12px;
    border: 1px solid rgba(245,245,240,0.16);
    background: rgba(8,9,16,0.55);
    font-family: "Avenir Next Condensed", "Avenir Next", sans-serif;
    font-weight: 800;
    font-size: 58px;
    letter-spacing: 0.02em;
    line-height: 0.95;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .key:nth-child(2), .key:nth-child(3) { color: #F5C518; }
  .key:nth-child(4) { color: #E8307A; }
  .partners {
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 16px 14px;
    border: 1px solid rgba(245,245,240,0.16);
    background: rgba(8,9,16,0.45);
  }
  .featuring {
    text-align: center;
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 22px; letter-spacing: 0.22em; font-weight: 700;
    color: rgba(245,245,240,0.62);
  }
  .marks {
    min-height: 0;
    display: flex; align-items: center; justify-content: center; gap: 16px;
  }
  .mark {
    width: 210px; height: 210px;
    border-radius: 50%;
    overflow: hidden;
    background: #0a0b14;
    display: flex; align-items: center; justify-content: center;
    flex: 0 0 auto;
    box-shadow: 0 12px 28px rgba(0,0,0,0.4);
  }
  .mark img { width: 100%; height: 100%; object-fit: cover; }
  .mark.rekt { background: radial-gradient(circle at 50% 45%, #1a1408, #0D0E1A 72%); }
  .mark.rekt img { width: 92%; height: 92%; object-fit: contain; }
  .times { font-weight: 300; font-size: 64px; color: #F5C518; line-height: 1; }
  .roles {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  }
  .role {
    text-align: center;
    padding: 12px 8px 8px;
    border-top: 1px solid rgba(245,245,240,0.14);
  }
  .role .who {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 18px; letter-spacing: 0.26em; font-weight: 700;
    color: #4DBFBF; margin-bottom: 4px;
  }
  .role .name { font-size: 36px; font-weight: 750; line-height: 1.05; }
  .ticket {
    display: grid;
    grid-template-columns: 1.05fr 0.9fr 1.35fr;
    border: 1px solid rgba(245,197,24,0.5);
    background: rgba(245,197,24,0.07);
  }
  .cell { padding: 16px 22px 18px; }
  .cell + .cell { border-left: 1px solid rgba(245,197,24,0.28); }
  .cell .lbl {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 18px; letter-spacing: 0.26em; font-weight: 700;
    color: #F5C518; margin-bottom: 6px;
  }
  .cell .val {
    font-size: 36px; font-weight: 750; letter-spacing: 0; line-height: 1.1;
    white-space: nowrap;
  }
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
        <div class="left">
          <div class="headline"><em>A</em>MA</div>
          <div class="ask">Ask anything.</div>
        </div>
        <div class="partners">
          <div class="featuring">BLOCKCHAIN CALLS × REKT CEO</div>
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
      <div class="keys">
        <div class="key">Memes</div>
        <div class="key">Movements</div>
        <div class="key">Degens</div>
        <div class="key">CEOs</div>
      </div>
      <div class="ticket">
        <div class="cell"><div class="lbl">DATE</div><div class="val">Sat 26 Sep 2026</div></div>
        <div class="cell"><div class="lbl">TIME</div><div class="val">4:00 PM EST</div></div>
        <div class="cell"><div class="lbl">VENUE</div><div class="val">t.me/TheBlockChainCallss</div></div>
      </div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(htmlPath, html);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h, deviceScaleFactor: 2 } });
await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(250);
const clip = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('.val, .key, .headline, .ask, .name, .featuring, .kicker, .chip')];
  return nodes.map((el) => {
    const r = el.getBoundingClientRect();
    const parent = el.parentElement.getBoundingClientRect();
    return {
      text: el.textContent.trim().slice(0, 40),
      overflowX: r.right > parent.right + 1 || r.left < parent.left - 1,
      overflowY: r.bottom > parent.bottom + 1 || r.top < parent.top - 1,
    };
  });
});
const clipped = clip.filter((c) => c.overflowX || c.overflowY);
if (clipped.length) console.log('CLIP', JSON.stringify(clipped, null, 2));
await page.locator('#board').screenshot({ path: out, type: 'png' });
await browser.close();
fs.unlinkSync(htmlPath);
console.log(out);

#!/usr/bin/env node
/** AMA board v3 — packed, two meme stickers, short facts from the brief. */
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(dir, 'assets');
const file = (name) => `file://${path.join(assets, name)}`;
const out = path.join(dir, 'ama-banner-v3.png');
const htmlPath = path.join(dir, '.ama-v3.html');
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
    width: ${w}px; height: ${h}px; position: relative; overflow: hidden;
    background:
      radial-gradient(ellipse 40% 50% at 0% 100%, rgba(232,48,122,0.16), transparent 55%),
      radial-gradient(ellipse 35% 40% at 100% 0%, rgba(77,191,191,0.14), transparent 50%),
      linear-gradient(160deg, #141628 0%, #0D0E1A 55%, #07080f 100%);
    color: #F5F5F0;
    font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.07;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: overlay;
  }
  .frame { position: absolute; inset: 16px; border: 1px solid rgba(245,197,24,0.32); pointer-events: none; }
  .stack {
    position: absolute; inset: 32px 36px 28px;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 14px;
  }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  .chip {
    display: inline-flex; align-items: center; gap: 10px;
    padding: 10px 14px;
    border: 1px solid rgba(232,48,122,0.8);
    color: #E8307A;
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 700; font-size: 22px; letter-spacing: 0.22em;
  }
  .chip .dot { width: 10px; height: 10px; border-radius: 50%; background: #E8307A; }
  .chip.quiet {
    border-color: rgba(245,245,240,0.22);
    color: rgba(245,245,240,0.7);
    letter-spacing: 0.2em;
  }
  .kicker {
    font-family: "Avenir Next Condensed", sans-serif;
    font-weight: 700; font-size: 22px; letter-spacing: 0.26em; color: #4DBFBF;
  }
  .main {
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 560px;
    gap: 14px;
  }
  .card {
    min-height: 0;
    border: 1px solid rgba(245,245,240,0.14);
    background: rgba(8,9,16,0.5);
    display: flex;
    flex-direction: column;
    padding: 12px;
    gap: 10px;
  }
  .bubble {
    align-self: flex-start;
    padding: 8px 12px;
    background: #F5F5F0; color: #0D0E1A;
    font-family: Impact, "Arial Black", sans-serif;
    font-size: 22px; letter-spacing: 0.02em; line-height: 1;
    box-shadow: 4px 4px 0 #F5C518;
  }
  .shot {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    border-radius: 4px;
    background: #05060c;
  }
  .shot { position: relative; }
  .shot img {
    width: 100%; height: 100%;
    object-fit: cover;
    object-position: center;
  }
  .shot.full img { object-fit: contain; background: #0a0c14; }
  .cap {
    position: absolute; left: 12px; top: 12px;
    padding: 8px 12px;
    background: #F5F5F0; color: #0D0E1A;
    font-family: Impact, "Arial Black", sans-serif;
    font-size: 26px; line-height: 1; letter-spacing: 0.02em;
  }
  .foot {
    font-family: "Avenir Next Condensed", sans-serif;
    font-weight: 800; font-size: 26px; letter-spacing: 0.06em;
    text-transform: uppercase; text-align: center; color: #F5C518;
  }
  .center {
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 4px 8px 0;
    gap: 10px;
  }
  .eyebrow {
    font-family: "Avenir Next Condensed", sans-serif;
    font-weight: 700; font-size: 22px; letter-spacing: 0.28em; color: #4DBFBF;
  }
  .headline {
    font-weight: 800; font-size: 148px; line-height: 0.82; letter-spacing: -0.04em;
  }
  .headline em { font-style: normal; color: #F5C518; }
  .ask {
    font-size: 44px; font-weight: 750; line-height: 1;
    border-bottom: 6px solid #F5C518;
    width: fit-content; padding-bottom: 6px;
  }
  .beats {
    display: grid;
    grid-template-rows: repeat(3, 1fr);
    gap: 8px;
    flex: 1 1 auto;
    min-height: 0;
  }
  .beat {
    display: flex; align-items: center; gap: 16px;
    padding: 12px 18px;
    border: 1px solid rgba(245,245,240,0.14);
    background: rgba(8,9,16,0.45);
  }
  .n {
    font-family: "Avenir Next Condensed", sans-serif;
    font-weight: 800; font-size: 22px; letter-spacing: 0.12em; color: #E8307A;
    flex: 0 0 auto;
  }
  .beat .copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .beat b {
    font-weight: 800; font-size: 34px; letter-spacing: 0.01em; line-height: 1;
    text-transform: uppercase;
  }
  .beat small {
    font-size: 20px; font-weight: 600; letter-spacing: 0.04em;
    color: rgba(245,245,240,0.62); text-transform: uppercase;
  }
  .beat:nth-child(2) b { color: #F5C518; }
  .beat:nth-child(3) b { color: #4DBFBF; }
  .stage {
    min-height: 0;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr);
    gap: 10px;
  }
  .featuring {
    text-align: center;
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 18px; letter-spacing: 0.18em; font-weight: 700;
    color: rgba(245,245,240,0.6);
  }
  .marks { display: flex; align-items: center; justify-content: center; gap: 12px; }
  .mark {
    width: 84px; height: 84px; border-radius: 50%; overflow: hidden;
    background: #0a0b14; display: flex; align-items: center; justify-content: center;
    flex: 0 0 auto;
  }
  .mark img { width: 100%; height: 100%; object-fit: cover; }
  .mark.rekt { background: radial-gradient(circle at 50% 45%, #1a1408, #0D0E1A 72%); }
  .mark.rekt img { width: 92%; height: 92%; object-fit: contain; }
  .times { font-size: 40px; font-weight: 300; color: #F5C518; line-height: 1; }
  .roles { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .role { text-align: center; padding-top: 8px; border-top: 1px solid rgba(245,245,240,0.12); }
  .role .who {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 15px; letter-spacing: 0.22em; font-weight: 700; color: #4DBFBF;
  }
  .role .name { font-size: 24px; font-weight: 750; line-height: 1.1; white-space: nowrap; }
  .ask-row {
    flex: 1 1 auto; min-height: 0;
    display: flex; flex-direction: column; gap: 8px;
  }
  .ask-row .shot { min-height: 140px; }
  .ask-row .foot { color: #F5F5F0; font-size: 22px; }
  .ticket {
    display: grid;
    grid-template-columns: 1.05fr 0.85fr 1.45fr;
    border: 1px solid rgba(245,197,24,0.5);
    background: rgba(245,197,24,0.07);
  }
  .cell { padding: 14px 20px 16px; }
  .cell + .cell { border-left: 1px solid rgba(245,197,24,0.28); }
  .lbl {
    font-family: "Avenir Next Condensed", sans-serif;
    font-size: 16px; letter-spacing: 0.24em; font-weight: 700; color: #F5C518; margin-bottom: 4px;
  }
  .val { font-size: 32px; font-weight: 750; line-height: 1.1; white-space: nowrap; }
</style>
</head>
<body>
  <div class="board" id="board">
    <div class="grain"></div>
    <div class="frame"></div>
    <div class="stack">
      <div class="top">
        <div class="chip"><span class="dot"></span>LIVE AMA</div>
        <div class="chip quiet">NFA · DYOR</div>
        <div class="kicker">PROJECT VOICE</div>
      </div>
      <div class="main">
        <div class="center">
          <div class="eyebrow">MEMECOIN MOVEMENT</div>
          <div class="headline"><em>A</em>MA</div>
          <div class="ask">Ask anything.</div>
          <div class="beats">
            <div class="beat"><span class="n">01</span><div class="copy"><b>Learn the lesson</b><small>From the loss</small></div></div>
            <div class="beat"><span class="n">02</span><div class="copy"><b>Survive the market</b><small>Stay in the game</small></div></div>
            <div class="beat"><span class="n">03</span><div class="copy"><b>Become the CEO</b><small>Degen to CEO</small></div></div>
          </div>
        </div>
        <div class="stage">
          <div class="card" style="align-items:center;gap:8px;padding:10px 12px 8px;">
            <div class="featuring">BLOCKCHAIN CALLS × REKT</div>
            <div class="marks">
              <div class="mark"><img src="${file('blockchain-calls-logo.jpg')}" alt="" /></div>
              <div class="times">×</div>
              <div class="mark rekt"><img src="${file('rekt-logo.png')}" alt="" /></div>
            </div>
            <div class="roles" style="width:100%;">
              <div class="role"><div class="who">HOST</div><div class="name">Federico</div></div>
              <div class="role"><div class="who">GUEST</div><div class="name">Rekt CEO</div></div>
            </div>
          </div>
          <div class="shot"><img src="${file('sticker-rekt.jpg')}" alt="" /><div class="cap">got rekt. lose the trade.</div></div>
          <div class="shot full"><img src="${file('sticker-ask.jpg')}" alt="" /><div class="cap">ask it. memes → movements</div></div>
        </div>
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
await page.waitForTimeout(300);
const clipped = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('.val, .beat b, .headline, .ask, .foot, .name, .mini, .bubble, .featuring')];
  return nodes.filter((el) => {
    const r = el.getBoundingClientRect();
    const p = el.parentElement.getBoundingClientRect();
    return r.right > p.right + 2 || r.left < p.left - 2 || r.bottom > p.bottom + 2;
  }).map((el) => el.textContent.trim().slice(0, 48));
});
if (clipped.length) console.log('CLIP', clipped);
await page.locator('#board').screenshot({ path: out, type: 'png' });
await browser.close();
fs.unlinkSync(htmlPath);
console.log(out);

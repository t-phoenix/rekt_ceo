#!/usr/bin/env node
/**
 * Lane posters — Adpr-style frame (hot pink + gold) with motion-graphic hero boards.
 *   node lanes/compose.mjs --brief lanes/campaign/trial-oct/01-prize/brief.json
 */
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? null : process.argv[i + 1];
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fileUrl(abs) {
  return `file://${abs}`;
}

function asset(briefDir, rel) {
  if (!rel) return '';
  const abs = path.resolve(briefDir, rel);
  return fs.existsSync(abs) ? fileUrl(abs) : '';
}

function frameColors(brief) {
  const frame = String(brief.frame || 'both').toLowerCase();
  if (frame === 'red' || frame === 'pink') return { color: '#E8307A', nested: false };
  if (frame === 'yellow' || frame === 'gold') return { color: '#F5C518', nested: false };
  return { color: '#E8307A', nested: true };
}

function frameCss(brief) {
  const { color, nested } = frameColors(brief);
  const inner = nested
    ? `.gold { width: 100%; height: 100%; padding: 10px; background: #F5C518; border-radius: 30px; }`
    : `.gold { width: 100%; height: 100%; padding: 0; background: transparent; border-radius: 30px; }`;
  return `
  .shell {
    width: 1080px; height: 1080px; padding: ${nested ? '16px' : '22px'};
    background: ${color}; border-radius: 40px;
  }
  ${inner}
  .board {
    position: relative; width: 100%; height: 100%; overflow: hidden;
    border-radius: 22px; color: #F5F5F0;
    font-family: "Avenir Next", "Avenir", "Helvetica Neue", sans-serif;
    background:
      radial-gradient(ellipse 85% 55% at 18% -8%, rgba(245,197,24,0.28), transparent 55%),
      radial-gradient(ellipse 70% 50% at 108% 12%, rgba(232,48,122,0.26), transparent 52%),
      radial-gradient(ellipse 60% 45% at 88% 108%, rgba(77,191,191,0.16), transparent 50%),
      radial-gradient(ellipse 50% 40% at -5% 80%, rgba(245,197,24,0.10), transparent 55%),
      linear-gradient(158deg, #16182a 0%, #0D0E1A 46%, #080910 100%);
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.11; z-index: 1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: soft-light;
  }
  .beam {
    position: absolute; width: 220%; height: 180px; left: -40%; top: 38%;
    background: linear-gradient(90deg, transparent, rgba(245,197,24,0.07), transparent);
    transform: rotate(-18deg); pointer-events: none; z-index: 1;
  }
  .beam.pink {
    top: 58%;
    background: linear-gradient(90deg, transparent, rgba(232,48,122,0.08), transparent);
    transform: rotate(12deg);
  }
  .edge {
    position: absolute; inset: 22px; border: 1px solid rgba(245,197,24,0.22);
    border-radius: 14px; pointer-events: none; z-index: 2;
  }
  .edge::after {
    content: ""; position: absolute; inset: 8px;
    border: 1px solid rgba(245,245,240,0.06); border-radius: 10px;
  }
`;
}

const heroCss = `
  .pad { position: absolute; inset: 36px; z-index: 3; display: flex; flex-direction: column; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .chips { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .chip {
    font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
    font-weight: 800; letter-spacing: 0.16em; font-size: 18px; color: #0D0E1A;
    background: #F5C518; padding: 8px 12px; border-radius: 8px;
  }
  .chip.ghost {
    color: #F5C518; background: rgba(13,14,26,0.55);
    border: 1px solid rgba(245,197,24,0.55);
  }
  .chip.pink {
    color: #fff; background: #E8307A;
  }
  .quiet {
    font-size: 15px; letter-spacing: 0.18em; color: rgba(245,245,240,0.5);
    font-weight: 700; text-transform: uppercase;
  }
  .hero {
    font-weight: 800; font-size: 96px; line-height: 0.88; letter-spacing: -0.03em;
    color: #F5C518; text-shadow: 0 0 48px rgba(245,197,24,0.28), 0 3px 0 rgba(0,0,0,0.4);
  }
  .hero.sm { font-size: 72px; }
  .hero.mega {
    font-size: 210px; line-height: 0.82; letter-spacing: -0.05em;
    background: linear-gradient(180deg, #FFE566 0%, #F5C518 45%, #C9A012 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
    filter: drop-shadow(0 8px 0 rgba(0,0,0,0.35)) drop-shadow(0 0 40px rgba(245,197,24,0.35));
  }
  .sub {
    font-size: 28px; line-height: 1.15; color: rgba(245,245,240,0.88); max-width: 620px;
    font-weight: 600;
  }
  .sub.tight { font-size: 24px; }
  .footer {
    margin-top: auto; font-size: 20px; letter-spacing: 0.06em;
    color: rgba(245,245,240,0.62); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .footer img { width: 72px; height: 72px; object-fit: contain; filter: drop-shadow(0 6px 16px rgba(0,0,0,0.45)); }
  .badge-only { width: 72px; height: 72px; object-fit: contain; }

  /* Prize vault */
  .prize-stage {
    flex: 1; min-height: 0; display: grid; grid-template-columns: 0.92fr 1.08fr;
    gap: 18px; align-items: stretch; margin-top: 18px;
  }
  .prize-copy { display: flex; flex-direction: column; justify-content: center; gap: 18px; min-width: 0; }
  .prize-meta { display: flex; flex-direction: column; gap: 10px; }
  .pill {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 14px 16px; border-radius: 14px;
    background: rgba(8,9,16,0.55); border: 1px solid rgba(245,197,24,0.28);
    box-shadow: 0 10px 30px rgba(0,0,0,0.25);
  }
  .pill b { font-size: 28px; color: #F5F5F0; letter-spacing: -0.02em; }
  .pill span { font-size: 20px; color: rgba(245,245,240,0.72); text-align: right; }
  .pill.pink { border-color: rgba(232,48,122,0.45); }
  .char-stage {
    position: relative; border-radius: 22px; overflow: hidden;
    background:
      radial-gradient(circle at 50% 30%, rgba(245,197,24,0.18), transparent 55%),
      linear-gradient(180deg, rgba(245,245,240,0.06), rgba(8,9,16,0.35));
    border: 1px solid rgba(245,245,240,0.12);
    box-shadow: inset 0 0 0 1px rgba(245,197,24,0.08), 0 18px 50px rgba(0,0,0,0.35);
  }
  .char-stage img.hero-meme {
    position: absolute; inset: 0; width: 100%; height: 100%;
    object-fit: cover; object-position: center 22%;
    transform: scale(1.04);
  }
  .char-stage .glow {
    position: absolute; inset: auto 8% -8% 8%; height: 38%;
    background: radial-gradient(ellipse at center, rgba(245,197,24,0.35), transparent 70%);
    filter: blur(8px); pointer-events: none;
  }
  .char-stage .caption {
    position: absolute; left: 14px; right: 14px; bottom: 14px; z-index: 2;
    padding: 10px 12px; border-radius: 12px;
    background: rgba(13,14,26,0.78); border: 1px solid rgba(245,197,24,0.35);
    font-size: 18px; font-weight: 700; letter-spacing: 0.04em; color: #F5F5F0;
    text-align: center;
  }
  .five-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .coin {
    aspect-ratio: 1; border-radius: 50%;
    display: grid; place-items: center;
    background: radial-gradient(circle at 35% 30%, #FFE566, #F5C518 55%, #B8860B);
    color: #0D0E1A; font-weight: 800; font-size: 18px;
    box-shadow: 0 6px 0 rgba(0,0,0,0.35), 0 0 18px rgba(245,197,24,0.35);
    border: 2px solid rgba(255,255,255,0.25);
  }

  /* Crew spotlight */
  .crew-stage {
    flex: 1; min-height: 0; display: grid; grid-template-columns: 0.85fr 1.15fr;
    gap: 20px; margin-top: 14px; align-items: stretch;
  }
  .crew-copy { display: flex; flex-direction: column; gap: 14px; justify-content: center; }
  .key-rail { display: flex; flex-direction: column; gap: 10px; }
  .key-card {
    display: flex; align-items: center; gap: 14px;
    padding: 16px 18px; border-radius: 16px;
    background: linear-gradient(105deg, rgba(245,197,24,0.14), rgba(8,9,16,0.55));
    border: 1px solid rgba(245,197,24,0.4);
    box-shadow: 0 12px 28px rgba(0,0,0,0.28);
  }
  .key-card i {
    font-style: normal; width: 54px; height: 54px; border-radius: 12px;
    display: grid; place-items: center; font-weight: 800; font-size: 18px; letter-spacing: 0.08em;
    background: #0D0E1A; color: #F5C518; border: 1px solid rgba(245,197,24,0.5);
  }
  .key-card div { display: flex; flex-direction: column; gap: 2px; }
  .key-card b { font-size: 26px; color: #F5F5F0; }
  .key-card span { font-size: 18px; color: rgba(245,245,240,0.65); }
  .sticker-wrap {
    position: relative; border-radius: 24px; overflow: hidden;
    background: rgba(8,9,16,0.4); border: 1px solid rgba(232,48,122,0.35);
    box-shadow: 0 22px 60px rgba(232,48,122,0.18), 0 10px 30px rgba(0,0,0,0.4);
    transform: rotate(1.5deg);
  }
  .sticker-wrap img {
    width: 100%; height: 100%; object-fit: cover; object-position: center 20%;
  }
  .sticker-wrap .tag {
    position: absolute; top: 16px; left: 16px; z-index: 2;
    padding: 8px 12px; border-radius: 999px; background: #E8307A; color: #fff;
    font-weight: 800; font-size: 16px; letter-spacing: 0.12em;
  }

  /* Receipts hero */
  .receipt-stage {
    flex: 1; min-height: 0; display: grid; grid-template-columns: 1.1fr 0.9fr;
    gap: 18px; margin-top: 12px;
  }
  .stamp-stack { display: flex; flex-direction: column; gap: 12px; justify-content: center; }
  .stamp {
    position: relative; padding: 18px 18px 18px 22px; border-radius: 16px;
    background: rgba(8,9,16,0.62); border: 1px dashed rgba(245,197,24,0.45);
    box-shadow: 0 10px 28px rgba(0,0,0,0.28);
    overflow: hidden;
  }
  .stamp::before {
    content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: #E8307A;
  }
  .stamp .n {
    font-family: "Avenir Next Condensed", sans-serif; font-weight: 800;
    letter-spacing: 0.14em; font-size: 14px; color: #E8307A; margin-bottom: 6px;
  }
  .stamp b { display: block; font-size: 30px; color: #F5F5F0; margin-bottom: 4px; }
  .stamp span { font-size: 20px; color: rgba(245,245,240,0.7); }
  .stamp .seal {
    position: absolute; right: 14px; top: 14px; width: 64px; height: 64px;
    border-radius: 50%; border: 3px solid rgba(232,48,122,0.85); color: #E8307A;
    display: grid; place-items: center; font-size: 11px; font-weight: 800;
    letter-spacing: 0.08em; text-align: center; line-height: 1.05;
    transform: rotate(12deg); opacity: 0.9;
    background: rgba(232,48,122,0.08);
  }

  /* Keys hero */
  .keys-hero-stage {
    flex: 1; min-height: 0; display: grid; grid-template-rows: 1fr auto;
    gap: 16px; margin-top: 10px;
  }
  .keys-banner {
    position: relative; border-radius: 22px; overflow: hidden; min-height: 0;
    border: 1px solid rgba(245,197,24,0.3);
    box-shadow: 0 18px 50px rgba(0,0,0,0.35);
  }
  .keys-banner img {
    width: 100%; height: 100%; object-fit: cover; object-position: center 35%;
  }
  .keys-banner .scrim {
    position: absolute; inset: 0;
    background: linear-gradient(90deg, rgba(13,14,26,0.82) 0%, rgba(13,14,26,0.35) 48%, rgba(13,14,26,0.15) 100%);
  }
  .keys-banner .overlay {
    position: absolute; inset: 0; padding: 28px; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px;
  }
  .slots3 {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;
  }
  .slot3 {
    padding: 18px 14px; border-radius: 16px; text-align: center;
    background: linear-gradient(180deg, rgba(245,197,24,0.16), rgba(8,9,16,0.7));
    border: 1px solid rgba(245,197,24,0.5);
    box-shadow: 0 12px 28px rgba(0,0,0,0.3);
  }
  .slot3 i {
    display: block; font-style: normal; font-weight: 800; letter-spacing: 0.16em;
    color: #F5C518; font-size: 18px; margin-bottom: 8px;
  }
  .slot3 b { font-size: 28px; color: #F5F5F0; }

  /* Legacy layouts kept for other lanes */
  .stack, .rows, .bits, .steps { display: flex; flex-direction: column; gap: 10px; flex: 1; }
  .line, .row, .bit, .step {
    display: flex; align-items: center; gap: 16px; flex: 1;
    padding: 16px 18px; border-radius: 14px;
    background: rgba(245,245,240,0.06); border: 1px solid rgba(245,245,240,0.12);
  }
  .line b, .row b { font-size: 32px; min-width: 180px; color: #F5F5F0; }
  .line span, .row span, .bit span, .step span { font-size: 24px; color: rgba(245,245,240,0.78); }
  .row { flex-direction: column; align-items: flex-start; gap: 4px; }
  .bit i, .step i { font-style: normal; font-weight: 800; color: #E8307A; letter-spacing: 0.08em; min-width: 120px; font-size: 18px; }
  .bit span, .step b { font-size: 28px; font-weight: 750; color: #F5F5F0; }
  .step { align-items: flex-start; }
  .step div { display: flex; flex-direction: column; gap: 2px; }
  .face { width: 100%; max-height: 280px; object-fit: contain; border-radius: 16px; }
  .meme { position: relative; flex: 1; min-height: 0; border-radius: 16px; overflow: hidden; background: #111; }
  .meme img { width: 100%; height: 100%; object-fit: cover; }
  .cap { position: absolute; left: 16px; right: 16px; text-align: center; font-family: Impact, "Arial Black", sans-serif; font-size: 42px; color: #fff; text-shadow: 3px 3px 0 #000; letter-spacing: 0.02em; }
  .cap.top { top: 16px; } .cap.bot { bottom: 16px; }
  .shit-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 8px; }
  .shit-foot b { font-size: 36px; color: #F5C518; }
  .shit-foot span { font-size: 22px; }
  .satire { font-size: 26px; font-weight: 700; color: #F5C518; line-height: 1.2; }
`;

function prizeHtml(b, urls) {
  const pills = (b.pills || []).map((p, i) =>
    `<div class="pill${i === 0 ? ' pink' : ''}"><b>${esc(p.k)}</b><span>${esc(p.v)}</span></div>`).join('');
  const coins = Array.from({ length: 5 }, (_, i) => `<div class="coin">$${esc(b.per || '10')}</div>`).join('');
  return `<div class="pad">
    <div class="top">
      <div class="chips">
        <span class="chip">${esc(b.kicker)}</span>
        <span class="chip ghost">${esc(b.mark || 'SEASON BOARD')}</span>
      </div>
      <span class="quiet">${esc(b.brand || 'REKT CEO')}</span>
    </div>
    <div class="prize-stage">
      <div class="prize-copy">
        <div class="hero mega">${esc(b.hero)}</div>
        <div class="sub">${esc(b.sub)}</div>
        <div class="five-row">${coins}</div>
        <div class="prize-meta">${pills}</div>
      </div>
      <div class="char-stage">
        <img class="hero-meme" src="${urls.sticker}" alt=""/>
        <div class="glow"></div>
        ${b.sticker_caption ? `<div class="caption">${esc(b.sticker_caption)}</div>` : ''}
      </div>
    </div>
    <div class="footer"><img src="${urls.badge}" alt=""/><span>${esc(b.footer)}</span></div>
  </div>`;
}

function crewHtml(b, urls) {
  const keys = (b.keys || b.steps || []).map((s, i) =>
    `<div class="key-card"><i>${String(i + 1).padStart(2, '0')}</i><div><b>${esc(s.t)}</b><span>${esc(s.d)}</span></div></div>`).join('');
  return `<div class="pad">
    <div class="top">
      <div class="chips">
        <span class="chip pink">${esc(b.kicker)}</span>
        <span class="chip ghost">${esc(b.mark || '3 LIVE CODES')}</span>
      </div>
      <span class="quiet">${esc(b.brand || 'REKT CEO')}</span>
    </div>
    <div class="crew-stage">
      <div class="crew-copy">
        <div class="hero sm">${esc(b.hero)}</div>
        <div class="sub tight">${esc(b.sub)}</div>
        <div class="key-rail">${keys}</div>
      </div>
      <div class="sticker-wrap">
        <span class="tag">${esc(b.sticker_tag || 'BRING ONE')}</span>
        <img src="${urls.sticker}" alt=""/>
      </div>
    </div>
    <div class="footer"><img class="badge-only" src="${urls.badge}" alt=""/><span>${esc(b.footer)}</span></div>
  </div>`;
}

function receiptsHtml(b, urls) {
  const stamps = (b.stamps || b.rows || []).map((r, i) =>
    `<div class="stamp">
      <div class="n">STEP ${String(i + 1).padStart(2, '0')}</div>
      <b>${esc(r.t)}</b><span>${esc(r.d)}</span>
      <div class="seal">PAID<br/>IN<br/>PROOF</div>
    </div>`).join('');
  return `<div class="pad">
    <div class="top">
      <div class="chips">
        <span class="chip">${esc(b.kicker)}</span>
        <span class="chip ghost">${esc(b.mark)}</span>
      </div>
      <span class="quiet">${esc(b.brand || 'REKT CEO')}</span>
    </div>
    <div style="margin-top:10px">
      <div class="hero sm">${esc(b.hero)}</div>
      <div class="sub" style="margin-top:8px">${esc(b.sub)}</div>
    </div>
    <div class="receipt-stage">
      <div class="stamp-stack">${stamps}</div>
      <div class="char-stage">
        <img class="hero-meme" src="${urls.sticker}" alt=""/>
        <div class="glow"></div>
        ${b.sticker_caption ? `<div class="caption">${esc(b.sticker_caption)}</div>` : ''}
      </div>
    </div>
    <div class="footer"><img src="${urls.badge}" alt=""/><span>${esc(b.footer)}</span></div>
  </div>`;
}

function keysHtml(b, urls) {
  const slots = (b.slots || []).map((s) =>
    `<div class="slot3"><i>${esc(s.n)}</i><b>${esc(s.t)}</b></div>`).join('');
  return `<div class="pad">
    <div class="top">
      <div class="chips">
        <span class="chip">${esc(b.kicker)}</span>
        <span class="chip pink">${esc(b.mark)}</span>
      </div>
      <span class="quiet">${esc(b.brand || 'REKT CEO')}</span>
    </div>
    <div class="keys-hero-stage">
      <div class="keys-banner">
        <img src="${urls.sticker}" alt=""/>
        <div class="scrim"></div>
        <div class="overlay">
          <div class="hero sm">${esc(b.hero)}</div>
          <div class="sub tight">${esc(b.sub)}</div>
        </div>
      </div>
      <div class="slots3">${slots}</div>
    </div>
    <div class="footer"><img src="${urls.badge}" alt=""/><span>${esc(b.footer)}</span></div>
  </div>`;
}

function infoHtml(b) {
  const rows = (b.rows || []).map((r) => `<div class="row"><b>${esc(r.t)}</b><span>${esc(r.d)}</span></div>`).join('');
  return `<div class="pad">
    <div class="top"><span class="chip">${esc(b.kicker)}</span><span class="quiet">${esc(b.mark)}</span></div>
    <div class="hero sm">${esc(b.hero)}</div>
    <div class="sub">${esc(b.sub)}</div>
    <div class="rows">${rows}</div>
    <div class="footer"><span>${esc(b.footer)}</span></div>
  </div>`;
}

function shitHtml(b, urls) {
  return `<div class="pad shit">
    <div class="meme"><img src="${urls.sticker}" alt=""/><div class="cap top">${esc(b.capTop)}</div><div class="cap bot">${esc(b.capBot)}</div></div>
    <div class="shit-foot"><b>${esc(b.hero)}</b><span>${esc(b.sub)}</span></div>
  </div>`;
}

function newsHtml(b) {
  const bits = (b.bits || []).map((x) => `<div class="bit"><i>${esc(x.k)}</i><span>${esc(x.v)}</span></div>`).join('');
  return `<div class="pad">
    <div class="top"><span class="chip">${esc(b.kicker)}</span><span class="quiet">${esc(b.mark)}</span></div>
    <div class="hero sm">${esc(b.hero)}</div>
    <div class="sub">${esc(b.sub)}</div>
    <div class="bits">${bits}</div>
    <div class="satire">${esc(b.closer)}</div>
    <div class="footer"><span>${esc(b.footer)}</span></div>
  </div>`;
}

function body(b, urls) {
  const layout = b.layout || 'info';
  if (layout === 'prize' || layout === 'prize-vault') return prizeHtml(b, urls);
  if (layout === 'crew' || layout === 'crew-spotlight') return crewHtml(b, urls);
  if (layout === 'receipts' || layout === 'receipt-hero') return receiptsHtml(b, urls);
  if (layout === 'keys' || layout === 'keys-hero') return keysHtml(b, urls);
  if (layout === 'shit') return shitHtml(b, urls);
  if (layout === 'news' || layout === 'story' || layout === 'edu') return newsHtml(b);
  return infoHtml(b);
}

async function main() {
  const briefPath = path.resolve(ROOT, arg('--brief') || '');
  const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
  const dir = path.dirname(briefPath);
  const urls = {
    badge: asset(dir, brief.badge || '../../shared/rekt-logo.png'),
    sticker: asset(dir, brief.sticker || ''),
  };
  if ((brief.layout || '').match(/prize|crew|receipt|keys/) && !urls.sticker) {
    throw new Error(`Missing sticker asset for ${brief.layout}: ${brief.sticker}`);
  }
  const html = `<!doctype html><html><head><meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1080px; background: transparent; }
  ${frameCss(brief)}
  ${heroCss}
</style></head><body>
  <div class="shell" id="board"><div class="gold"><div class="board">
    <div class="grain"></div><div class="beam"></div><div class="beam pink"></div><div class="edge"></div>
    ${body(brief, urls)}
  </div></div></div>
</body></html>`;
  const htmlPath = path.join(dir, '.artboard.html');
  const out = path.join(dir, brief.output || 'poster.png');
  fs.writeFileSync(htmlPath, html);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080, deviceScaleFactor: 2 } });
  await page.goto(fileUrl(htmlPath), { waitUntil: 'networkidle' });
  await page.locator('#board').screenshot({ path: out, type: 'png', omitBackground: false });
  await browser.close();
  fs.unlinkSync(htmlPath);
  console.log(path.relative(ROOT, out));
}

main().catch((e) => { console.error(e); process.exit(1); });

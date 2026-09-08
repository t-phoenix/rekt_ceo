/**
 * Lane C layout HTML builders for compose-campaign-poster.mjs
 * Forms: meme-led-frame | poster-led | memetic-split | receipt-ticket | evidence-board
 */
export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function baseFonts() {
  return `@font-face {
    font-family: "ImpactLocal";
    src: local("Impact"), url("file:///System/Library/Fonts/Supplemental/Impact.ttf");
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }`;
}

function grainCss() {
  return `.grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: soft-light;
  }`;
}

/** split_verdict */
export function buildMemeticSplitHtml(brief, assetUrls, w, h) {
  const left = brief.panels?.left || {};
  const right = brief.panels?.right || {};
  const points = (brief.key_points || []).slice(0, 2);
  const frameImg = assetUrls.frame
    ? `<img class="adpr-frame" src="${assetUrls.frame}" alt="" />`
    : '';

  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
${baseFonts()}
html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
.board {
  position: relative; width: ${w}px; height: ${h}px; overflow: hidden;
  background:
    radial-gradient(ellipse 70% 50% at 20% 30%, rgba(232,48,122,0.22), transparent 55%),
    radial-gradient(ellipse 60% 45% at 85% 70%, rgba(245,197,24,0.14), transparent 50%),
    linear-gradient(160deg, #14121c 0%, #0D0E1A 55%, #080910 100%);
  color: #F5F5F0; font-family: "Avenir Next", "Avenir", sans-serif;
}
${grainCss()}
.adpr-frame {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: fill; pointer-events: none; z-index: 8; mix-blend-mode: screen; opacity: 0.92;
}
.inner { position: absolute; inset: 48px 44px 44px; display: flex; flex-direction: column; z-index: 2; }
.topbar { display: flex; justify-content: space-between; align-items: center; flex: 0 0 auto; }
.chips { display: flex; gap: 8px; }
.chip {
  padding: 7px 12px; border: 1px solid rgba(245,197,24,0.65); color: #F5C518;
  font-family: "Avenir Next Condensed", "DIN Condensed", sans-serif;
  font-size: 14px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase;
  background: rgba(13,14,26,0.7);
}
.chip.pink { border-color: rgba(232,48,122,0.7); color: #E8307A; }
.brand-mark {
  font-family: "Avenir Next Condensed", sans-serif; font-size: 14px; font-weight: 700;
  letter-spacing: 0.18em; color: rgba(245,245,240,0.45); text-transform: uppercase;
}
.panels {
  flex: 1 1 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
  margin-top: 18px; min-height: 0;
}
.panel {
  position: relative; border: 1px solid rgba(245,245,240,0.14);
  background: rgba(8,9,16,0.55); display: flex; flex-direction: column;
  align-items: center; justify-content: flex-end; padding: 14px 12px 16px; overflow: hidden;
}
.panel.left { border-color: rgba(232,48,122,0.35); }
.panel.right { border-color: rgba(245,197,24,0.4); }
.panel .label {
  position: absolute; top: 12px; left: 12px;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 16px; font-weight: 800;
  letter-spacing: 0.2em; text-transform: uppercase;
}
.panel.left .label { color: #E8307A; }
.panel.right .label { color: #F5C518; }
.panel img.face {
  width: 78%; max-height: 62%; object-fit: contain;
  filter: drop-shadow(0 10px 18px rgba(0,0,0,0.5));
  margin-bottom: 10px;
}
.micro {
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 18px;
  color: rgba(245,245,240,0.85); text-align: center; letter-spacing: 0.02em;
}
.punch {
  flex: 0 0 auto; margin-top: 16px; text-align: center;
}
.punch .top {
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 42px;
  color: #F5F5F0; text-shadow: 3px 3px 0 #000; letter-spacing: 0.02em; line-height: 1.05;
}
.punch .bot {
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 42px;
  color: #F5C518; text-shadow: 3px 3px 0 #000; letter-spacing: 0.02em; margin-top: 4px;
}
.facts {
  flex: 0 0 auto; margin-top: 12px; display: flex; justify-content: center; gap: 28px;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 18px; letter-spacing: 0.08em;
  text-transform: lowercase; color: rgba(245,245,240,0.55);
}
.rail {
  flex: 0 0 auto; margin-top: 14px; display: flex; align-items: center; justify-content: space-between;
}
.rail img.badge { width: 72px; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.45)); }
.rail .footer {
  font-family: "Avenir Next Condensed", sans-serif; font-size: 18px; letter-spacing: 0.16em;
  color: rgba(245,245,240,0.42); text-transform: lowercase;
}
</style></head>
<body>
<div class="board" id="board">
  <div class="grain"></div>
  ${frameImg}
  <div class="inner">
    <div class="topbar">
      <div class="chips">
        <div class="chip">${escapeHtml(brief.chip || 'SEASON 1')}</div>
        ${brief.chip_secondary ? `<div class="chip pink">${escapeHtml(brief.chip_secondary)}</div>` : ''}
      </div>
      <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
    </div>
    <div class="panels">
      <div class="panel left">
        <div class="label">${escapeHtml(left.label || 'VIBES')}</div>
        <img class="face" src="${assetUrls.sticker_left || assetUrls.sticker}" alt="" />
        <div class="micro">${escapeHtml(left.micro || '')}</div>
      </div>
      <div class="panel right">
        <div class="label">${escapeHtml(right.label || 'MISSIONS')}</div>
        <img class="face" src="${assetUrls.sticker_right || assetUrls.sticker}" alt="" />
        <div class="micro">${escapeHtml(right.micro || '')}</div>
      </div>
    </div>
    <div class="punch">
      <div class="top">${escapeHtml(brief.punch_top || brief.headline || '')}</div>
      <div class="bot">${escapeHtml(brief.punch_bottom || brief.support || '')}</div>
    </div>
    ${
      points.length
        ? `<div class="facts">${points.map((p) => `<span>${escapeHtml(p)}</span>`).join('<span class="sep">·</span>')}</div>`
        : ''
    }
    <div class="rail">
      <img class="badge" src="${assetUrls.badge}" alt="" />
      <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
    </div>
  </div>
</div>
</body></html>`;
}

/** meme_led_frame */
export function buildMemeLedFrameHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 2);
  const frameImg = assetUrls.frame
    ? `<img class="adpr-frame" src="${assetUrls.frame}" alt="" />`
    : '';
  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
${baseFonts()}
html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #000; }
.board { position: relative; width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
.meme-bleed {
  position: absolute; inset: 56px 48px 120px; display: flex; align-items: center; justify-content: center;
  background: #111;
}
.meme-bleed img { max-width: 100%; max-height: 100%; object-fit: contain; }
.adpr-frame {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: fill;
  pointer-events: none; z-index: 5; mix-blend-mode: screen; opacity: 0.95;
}
.captions {
  position: absolute; left: 64px; right: 64px; top: 72px; z-index: 4; text-align: center;
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 40px; color: #fff;
  text-shadow: 3px 3px 0 #000; line-height: 1.1;
}
.captions .bot { margin-top: 8px; color: #F5C518; }
.bottom {
  position: absolute; left: 56px; right: 56px; bottom: 52px; z-index: 4;
  display: flex; align-items: flex-end; justify-content: space-between;
}
.facts {
  display: flex; flex-direction: column; gap: 4px;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 16px; letter-spacing: 0.1em;
  text-transform: lowercase; color: rgba(245,245,240,0.55);
}
.badge { width: 68px; }
.footer {
  position: absolute; left: 0; right: 0; bottom: 22px; text-align: center; z-index: 4;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 16px; letter-spacing: 0.16em;
  color: rgba(245,245,240,0.4); text-transform: lowercase;
}
.chip {
  position: absolute; top: 58px; left: 58px; z-index: 6;
  padding: 6px 10px; border: 1px solid rgba(245,197,24,0.6); color: #F5C518;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 12px; font-weight: 700;
  letter-spacing: 0.18em; background: rgba(0,0,0,0.55);
}
</style></head>
<body>
<div class="board" id="board">
  <div class="chip">${escapeHtml(brief.chip || 'SEASON 1')}</div>
  <div class="meme-bleed"><img src="${assetUrls.sticker || assetUrls.meme}" alt="" /></div>
  <div class="captions">
    <div>${escapeHtml(brief.punch_top || '')}</div>
    <div class="bot">${escapeHtml(brief.punch_bottom || '')}</div>
  </div>
  ${frameImg}
  <div class="bottom">
    <div class="facts">${points.map((p) => `<span>${escapeHtml(p)}</span>`).join('')}</div>
    <img class="badge" src="${assetUrls.badge}" alt="" />
  </div>
  <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
</div>
</body></html>`;
}

/** poster_led_stage */
export function buildPosterLedHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 3);
  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
${baseFonts()}
html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
.board {
  position: relative; width: ${w}px; height: ${h}px; overflow: hidden;
  background:
    radial-gradient(ellipse 80% 50% at 50% 0%, rgba(245,197,24,0.16), transparent 55%),
    linear-gradient(165deg, #12131f, #0D0E1A 50%, #080910);
  color: #F5F5F0; font-family: "Avenir Next", sans-serif;
}
${grainCss()}
.edge { position: absolute; inset: 28px; border: 1px solid rgba(245,197,24,0.28); pointer-events: none; }
.stack { position: absolute; inset: 52px; display: flex; flex-direction: column; }
.topbar { display: flex; justify-content: space-between; }
.chip {
  padding: 8px 12px; border: 1px solid rgba(245,197,24,0.6); color: #F5C518;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em;
}
.brand-mark { font-family: "Avenir Next Condensed", sans-serif; letter-spacing: 0.18em; color: rgba(245,245,240,0.45); font-size: 14px; font-weight: 700; }
.hero { margin-top: 36px; }
.headline {
  font-weight: 800; font-size: 72px; line-height: 0.95; color: #F5C518; letter-spacing: 0.02em;
}
.support { margin-top: 14px; font-size: 26px; color: rgba(245,245,240,0.85); }
.row {
  flex: 1; margin-top: 28px; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 16px; min-height: 0;
}
.points { list-style: none; display: flex; flex-direction: column; gap: 14px; justify-content: center; }
.points li {
  font-family: "Avenir Next Condensed", sans-serif; font-size: 26px; letter-spacing: 0.06em;
  text-transform: lowercase; color: rgba(245,245,240,0.75);
}
.points li::before { content: "▸ "; color: #4DBFBF; }
.sticker-col { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sticker-col img { width: 240px; filter: drop-shadow(0 12px 20px rgba(0,0,0,0.5)); transform: rotate(-4deg); }
.bubble {
  margin-bottom: 10px; padding: 10px 12px; background: #F5F5F0; color: #0D0E1A;
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 16px; box-shadow: 4px 4px 0 #E8307A;
}
.rail { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; }
.badge { width: 80px; }
.footer { font-family: "Avenir Next Condensed", sans-serif; letter-spacing: 0.16em; color: rgba(245,245,240,0.42); font-size: 18px; }
</style></head>
<body>
<div class="board" id="board">
  <div class="grain"></div><div class="edge"></div>
  <div class="stack">
    <div class="topbar">
      <div class="chip">${escapeHtml(brief.chip || 'SEASON 1')}</div>
      <div class="brand-mark">${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
    </div>
    <div class="hero">
      <div class="headline">${escapeHtml(brief.headline || '')}</div>
      <div class="support">${escapeHtml(brief.support || '')}</div>
    </div>
    <div class="row">
      <ul class="points">${points.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
      <div class="sticker-col">
        ${brief.sticker_caption ? `<div class="bubble">${escapeHtml(brief.sticker_caption)}</div>` : ''}
        <img src="${assetUrls.sticker}" alt="" />
      </div>
    </div>
    <div class="rail">
      <img class="badge" src="${assetUrls.badge}" alt="" />
      <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
    </div>
  </div>
</div>
</body></html>`;
}

/** receipt_ticket */
export function buildReceiptTicketHtml(brief, assetUrls, w, h) {
  const lines = (brief.key_points || brief.ticket_lines || []).slice(0, 4);
  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
${baseFonts()}
html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
.board {
  position: relative; width: ${w}px; height: ${h}px;
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse at 50% 40%, rgba(245,197,24,0.12), transparent 55%), #0D0E1A;
}
${grainCss()}
.ticket {
  width: 880px; min-height: 0; background: #F5F5F0; color: #0D0E1A;
  padding: 32px 40px 28px; position: relative;
  box-shadow: 0 20px 50px rgba(0,0,0,0.45);
}
.ticket::before, .ticket::after {
  content: ""; position: absolute; left: 0; right: 0; height: 14px;
  background: radial-gradient(circle, #0D0E1A 6px, transparent 7px) repeat-x;
  background-size: 22px 14px;
}
.ticket::before { top: -7px; }
.ticket::after { bottom: -7px; }
.head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px dashed #0D0E1A; padding-bottom: 16px; }
.head .season { font-family: "Avenir Next Condensed", sans-serif; font-weight: 800; letter-spacing: 0.2em; font-size: 18px; }
.head img { width: 64px; }
.title {
  margin-top: 20px; font-family: "ImpactLocal", Impact, sans-serif; font-size: 52px; line-height: 1.05;
}
.sub { margin-top: 8px; font-size: 22px; opacity: 0.75; }
.stamp-wrap { margin: 16px auto 4px; text-align: center; position: relative; width: fit-content; }
.stamp-face {
  width: 240px; display: block; transform: rotate(-6deg); margin: 0 auto;
  filter: drop-shadow(4px 4px 0 #E8307A);
}
.stamp-cap {
  display: inline-block; margin-top: 10px; padding: 8px 12px; background: #0D0E1A; color: #F5F5F0;
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 16px; transform: rotate(2deg);
  box-shadow: 3px 3px 0 #E8307A;
}
.lines { margin-top: 12px; border-top: 2px dashed #0D0E1A; padding-top: 18px; }
.lines .row {
  display: flex; justify-content: space-between; padding: 10px 0;
  font-family: "Avenir Next Condensed", sans-serif; font-size: 22px; letter-spacing: 0.04em;
  border-bottom: 1px solid rgba(13,14,26,0.15);
}
.foot {
  margin-top: 24px; display: flex; align-items: center; justify-content: space-between;
  font-family: "Avenir Next Condensed", sans-serif; letter-spacing: 0.16em; font-size: 18px; opacity: 0.7;
}
.foot img.glasses { width: 72px; transform: rotate(-8deg); }
</style></head>
<body>
<div class="board" id="board">
  <div class="grain"></div>
  <div class="ticket">
    <div class="head">
      <div class="season">${escapeHtml(brief.chip || 'SEASON 1')} · ${escapeHtml(brief.brand_mark || 'REKT CEO')}</div>
      <img src="${assetUrls.badge}" alt="" />
    </div>
    <div class="title">${escapeHtml(brief.headline || brief.punch_top || '')}</div>
    <div class="sub">${escapeHtml(brief.support || brief.punch_bottom || '')}</div>
    <div class="stamp-wrap">
      <img class="stamp-face" src="${assetUrls.sticker}" alt="" />
      ${brief.sticker_caption ? `<div class="stamp-cap">${escapeHtml(brief.sticker_caption)}</div>` : ''}
    </div>
    <div class="lines">
      ${lines
        .map(
          (p, i) =>
            `<div class="row"><span>${String(i + 1).padStart(2, '0')}</span><span>${escapeHtml(p)}</span></div>`,
        )
        .join('')}
    </div>
    <div class="foot">
      ${assetUrls.secondary ? `<img class="glasses" src="${assetUrls.secondary}" alt="" />` : '<span></span>'}
      <span>${escapeHtml(brief.footer || 'rektceo.club/launch')}</span>
    </div>
  </div>
</div>
</body></html>`;
}

/** evidence_board */
export function buildEvidenceBoardHtml(brief, assetUrls, w, h) {
  const points = (brief.key_points || []).slice(0, 2);
  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
${baseFonts()}
html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0D0E1A; }
.board {
  position: relative; width: ${w}px; height: ${h}px; overflow: hidden;
  background: linear-gradient(180deg, #1a1520, #0D0E1A 40%, #080910);
  color: #F5F5F0; font-family: "Avenir Next", sans-serif;
}
${grainCss()}
.frame { position: absolute; inset: 32px; border: 2px solid rgba(232,48,122,0.45); }
.inner { position: absolute; inset: 56px; display: flex; flex-direction: column; }
.kicker {
  font-family: "Avenir Next Condensed", sans-serif; letter-spacing: 0.24em; color: #4DBFBF;
  font-size: 16px; font-weight: 700; text-transform: uppercase;
}
.verdict {
  margin-top: 14px; font-family: "ImpactLocal", Impact, sans-serif; font-size: 44px;
  text-shadow: 3px 3px 0 #000; line-height: 1.1;
}
.proof {
  flex: 1; margin: 24px 0; border: 1px solid rgba(245,245,240,0.16);
  background: rgba(8,9,16,0.5); display: flex; align-items: center; justify-content: center;
  padding: 20px;
}
.proof img { max-width: 70%; max-height: 100%; object-fit: contain; filter: drop-shadow(0 12px 24px rgba(0,0,0,0.5)); }
.caption {
  font-family: "ImpactLocal", Impact, sans-serif; font-size: 22px; color: #F5C518; text-align: center;
  margin-bottom: 16px;
}
.facts {
  display: flex; gap: 24px; font-family: "Avenir Next Condensed", sans-serif;
  font-size: 18px; letter-spacing: 0.08em; text-transform: lowercase; color: rgba(245,245,240,0.55);
}
.rail { margin-top: auto; display: flex; justify-content: space-between; align-items: center; padding-top: 16px; }
.badge { width: 72px; }
.footer { font-family: "Avenir Next Condensed", sans-serif; letter-spacing: 0.16em; color: rgba(245,245,240,0.42); font-size: 18px; }
</style></head>
<body>
<div class="board" id="board">
  <div class="grain"></div><div class="frame"></div>
  <div class="inner">
    <div class="kicker">${escapeHtml(brief.kicker || brief.chip || 'SEASON 1')}</div>
    <div class="verdict">${escapeHtml(brief.headline || brief.punch_top || '')}</div>
    <div class="proof"><img src="${assetUrls.sticker}" alt="" /></div>
    <div class="caption">${escapeHtml(brief.sticker_caption || brief.punch_bottom || '')}</div>
    <div class="facts">${points.map((p) => `<span>${escapeHtml(p)}</span>`).join('')}</div>
    <div class="rail">
      <img class="badge" src="${assetUrls.badge}" alt="" />
      <div class="footer">${escapeHtml(brief.footer || 'rektceo.club/launch')}</div>
    </div>
  </div>
</div>
</body></html>`;
}

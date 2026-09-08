/**
 * Burn classic meme captions (top/bottom) onto a branded image.
 * Uses Pillow + Impact (macOS) for reliable readable text — not SVG/sharp fonts.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { ROOT } from './shared.mjs';

const IMPACT = '/System/Library/Fonts/Supplemental/Impact.ttf';
const ARIAL_BLACK = '/System/Library/Fonts/Supplemental/Arial Black.ttf';

function pickFont() {
  if (fs.existsSync(IMPACT)) return IMPACT;
  if (fs.existsSync(ARIAL_BLACK)) return ARIAL_BLACK;
  return null;
}

function wrapLines(text, maxChars = 18) {
  const words = String(text || '')
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

/**
 * Burn captions with a short Python/Pillow helper (Impact stroke text).
 */
export async function burnCaptionsOntoMeme({
  imagePath = null,
  imageUrl = null,
  topText = '',
  bottomText = '',
  outPath,
}) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  let input = imagePath;
  let tmpDownload = null;
  if (!input && imageUrl) {
    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error(`Failed to download branded image: HTTP ${res.status}`);
    tmpDownload = path.join(path.dirname(outPath), `.dl-${Date.now()}.png`);
    fs.writeFileSync(tmpDownload, Buffer.from(await res.arrayBuffer()));
    input = tmpDownload;
  }
  if (!input || !fs.existsSync(input)) {
    throw new Error('burnCaptionsOntoMeme: imagePath or imageUrl required');
  }

  const font = pickFont();
  if (!font) {
    throw new Error('No Impact/Arial Black font found for meme captions');
  }

  const topLines = wrapLines(topText);
  const bottomLines = wrapLines(bottomText);
  const payload = {
    input,
    out: outPath,
    font,
    top: topLines,
    bottom: bottomLines,
  };
  const payloadPath = path.join(path.dirname(outPath), `.caption-job-${Date.now()}.json`);
  fs.writeFileSync(payloadPath, JSON.stringify(payload));

  const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont

job = json.load(open(sys.argv[1]))
im = Image.open(job["input"]).convert("RGBA")
w, h = im.size
draw = ImageDraw.Draw(im)

def fit_font(lines, max_w_ratio=0.92):
    if not lines:
        return None, 1
    size = max(42, int(w * 0.085))
    while size >= 28:
        font = ImageFont.truetype(job["font"], size)
        widest = max(draw.textlength(line, font=font) for line in lines)
        if widest <= w * max_w_ratio:
            return font, size
        size -= 2
    return ImageFont.truetype(job["font"], 28), 28

def draw_block(lines, y_center):
    if not lines:
        return
    font, size = fit_font(lines)
    stroke = max(4, size // 8)
    gap = int(size * 1.12)
    total_h = gap * (len(lines) - 1)
    y0 = y_center - total_h / 2
    for i, line in enumerate(lines):
        y = y0 + i * gap
        # shadow / outline via stroke
        draw.text(
            (w / 2, y),
            line,
            font=font,
            fill="white",
            stroke_width=stroke,
            stroke_fill="black",
            anchor="mm",
        )

pad = int(h * 0.06)
draw_block(job["top"], pad + int(h * 0.06))
draw_block(job["bottom"], h - pad - int(h * 0.05))
im.convert("RGB").save(job["out"], "PNG", optimize=True)
print("ok", job["out"])
`;

  const scriptPath = path.join(path.dirname(outPath), `.caption-burn-${Date.now()}.py`);
  fs.writeFileSync(scriptPath, py);
  const r = spawnSync('python3', [scriptPath, payloadPath], { encoding: 'utf8' });
  try { fs.unlinkSync(scriptPath); } catch { /* ignore */ }
  try { fs.unlinkSync(payloadPath); } catch { /* ignore */ }
  if (tmpDownload) {
    try { fs.unlinkSync(tmpDownload); } catch { /* ignore */ }
  }
  if (r.status !== 0) {
    throw new Error(`caption burn failed: ${r.stderr || r.stdout || r.status}`);
  }

  return {
    outPath,
    topLines,
    bottomLines,
  };
}

/** Editorial fallback when LLM captions fail — brand + brief aware. */
export function editorialCaptionsFromBrief(brief) {
  const hook = String(brief.hook || brief.idea?.title || '').trim();
  const ctx = String(brief.caption_context || '').toLowerCase();
  const theme = String(brief.theme || brief.vertical || '').toLowerCase();

  if (/bag|rail|story|chart/.test(ctx) || /token|bag/.test(theme)) {
    return {
      top_text: "BAGS AREN'T A PERSONALITY",
      bottom_text: "THEY'RE A RECEIPT",
      source: 'editorial_fallback',
    };
  }
  if (/identity|pfp|anon/.test(ctx + theme)) {
    return {
      top_text: 'IDENTITY > ANON COPE',
      bottom_text: 'LOOK LIKE YOU MEAN IT',
      source: 'editorial_fallback',
    };
  }
  if (/show.?up|mission|launch/.test(ctx + theme)) {
    return {
      top_text: 'THE ONES WHO MAKE IT',
      bottom_text: 'KEEP RECEIPTS',
      source: 'editorial_fallback',
    };
  }
  const top = hook
    ? hook.replace(/[^\w\s'’.-]/g, '').trim().slice(0, 48).toUpperCase()
    : 'STOP CALLING IT UNLUCKY';
  return {
    top_text: top || 'GOT REKT',
    bottom_text: 'OWN THE CHAPTER',
    source: 'editorial_fallback',
  };
}

#!/usr/bin/env node
/**
 * Export ready-to-post markdown for X / Discord / Telegram.
 *
 * Usage:
 *   node scripts/export-posts.mjs --day 1
 */
import fs from 'fs';
import path from 'path';
import { dayDir, padDay, ensureDir, ROOT } from './lib/shared.mjs';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

const day = Number(arg('day', '1'));
const week = arg('week', 'week-01');
const dir = dayDir(day, week);
const briefPath = path.join(dir, 'brief.json');
const creativePath = path.join(dir, 'creative.json');

if (!fs.existsSync(briefPath)) {
  console.error(`Missing brief.json — run inject-trend first for day ${day}`);
  process.exit(1);
}

const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
const creative = fs.existsSync(creativePath)
  ? JSON.parse(fs.readFileSync(creativePath, 'utf8'))
  : null;

const memePath = creative?.meme?.path
  || (fs.existsSync(path.join(dir, 'meme.png')) ? path.relative(ROOT, path.join(dir, 'meme.png')) : null);
const brandedUrl = creative?.brandify?.generatedImageUrl || null;
const top = creative?.meme?.top_text || creative?.caption?.top_text || '';
const bottom = creative?.meme?.bottom_text || creative?.caption?.bottom_text || '';
const memeLines = [top, bottom].filter(Boolean).join(' / ');

const attachLine = memePath
  ? `**Attach final meme:** \`${memePath}\` (captions burned in)`
  : brandedUrl
    ? `**Attach branded (no captions yet):** ${brandedUrl}`
    : '**Attach image:** _(run generate-day)_';

const md = `# Day ${padDay(day)} — Ready to post

Generated: ${new Date().toISOString()}
Template: ${creative?.template?.id || '(not generated)'} (${creative?.template?.category || brief.template_category})
${creative?.dryRun ? '\n> DRY RUN — replace creative before publishing.\n' : ''}

## Make-a-meme checklist
1. Pick template ✓  
2. Brandify ✓  
3. Burn captions onto image ✓ → \`meme.png\`

${memeLines ? `_On-image captions:_ **${memeLines}**` : ''}

## X (primary)

${brief.body || brief.hook}

${attachLine}

### Optional reply
${brief.alt_reply || '_none_'}

## Discord

${brief.discord_tg || brief.hook}

${memePath ? `Image: \`${memePath}\`` : ''}

## Telegram

${brief.discord_tg || brief.hook}

${memePath ? `Image: \`${memePath}\`` : ''}

## Meta
- Product hint: \`${brief.product_hint}\`
- CTA: ${brief.cta?.line || ''}
- Intensity: ${brief.intensity} · Audience: ${brief.audience}
- Inject: ${brief.inject ? brief.inject.headline : 'none'}
- Override: ${brief.override || 'none'}

## QA checklist
- [ ] Hook stops the scroll
- [ ] One soft CTA only (in post text, not on meme)
- [ ] No financial promises
- [ ] Template not repeated this week
- [ ] Meme readable on mobile (top/bottom captions)
- [ ] Final file is \`meme.png\` (branded + captions)
`;

ensureDir(dir);
const out = path.join(dir, 'POST.md');
fs.writeFileSync(out, md);
console.log(`Wrote packages/${week}/day-${padDay(day)}/POST.md`);

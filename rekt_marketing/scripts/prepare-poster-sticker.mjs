#!/usr/bin/env node
/**
 * Brandify meme template (x402) + face-aligned happy glasses → poster sticker PNG.
 *
 *   node scripts/prepare-poster-sticker.mjs --week campaign-week-02 --day 3
 *   node scripts/prepare-poster-sticker.mjs --brief packages/.../poster-brief.json --dry-run
 */
import fs from 'fs';
import path from 'path';
import { ROOT, padDay } from './lib/shared.mjs';
import { preparePosterSticker } from './lib/brandify-poster-sticker.mjs';
import { checkBrandifyHealth } from './lib/brandify-client.mjs';

function arg(flag, fallback = null) {
  const i = process.argv.indexOf(flag);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

function has(flag) {
  return process.argv.includes(flag);
}

async function main() {
  const day = Number(arg('--day', '0'));
  const week = arg('--week', 'campaign-week-02');
  const dryRun = has('--dry-run');
  const skipBrandify = has('--skip-brandify');
  const briefPath = path.resolve(
    arg('--brief', path.join(ROOT, 'packages', week, `day-${padDay(day)}`, 'poster-brief.json')),
  );

  if (!fs.existsSync(briefPath)) {
    console.error(`Missing poster brief: ${briefPath}`);
    process.exit(1);
  }

  const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
  const packageDir = path.dirname(briefPath);

  if (!dryRun && !skipBrandify) {
    const health = await checkBrandifyHealth();
    console.log('Brandify health:', health.online ? 'ok' : health.error || 'offline');
  }

  const result = await preparePosterSticker(brief, packageDir, { dryRun, skipBrandify });
  console.log(JSON.stringify(result, null, 2));
  console.log(`Sticker ready → ${path.relative(ROOT, result.paths.final)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

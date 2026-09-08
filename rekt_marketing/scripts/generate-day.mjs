#!/usr/bin/env node
/**
 * Generate a finished meme for a day from packages/{week}/day-NN/brief.json
 * Pipeline: pick template → Brandify → captions → burn onto meme.png
 *
 * Usage:
 *   node scripts/inject-trend.mjs --day 1
 *   node scripts/generate-day.mjs --day 1
 *   node scripts/generate-day.mjs --day 1 --dry-run
 */
import fs from 'fs';
import path from 'path';
import {
  ROOT,
  padDay,
  dayDir,
  writeJson,
  ensureDir,
} from './lib/shared.mjs';
import {
  generateCreativeFromBrief,
  checkBrandifyHealth,
} from './lib/brandify-client.mjs';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

const day = Number(arg('day', '1'));
const dryRun = process.argv.includes('--dry-run');
const week = arg('week', 'week-01');

const briefPath = path.join(dayDir(day, week), 'brief.json');
if (!fs.existsSync(briefPath)) {
  console.error(`Missing brief. Run: node scripts/inject-trend.mjs --day ${day} --week ${week}`);
  process.exit(1);
}

const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
if (brief.skip_generate) {
  console.log('skip_generate=true in brief — writing skipped marker only.');
  writeJson(path.join(dayDir(day, week), 'creative.json'), { skipped: true, reason: 'skip_generate' });
  process.exit(0);
}

const health = await checkBrandifyHealth();
console.log(`Brandify health: ${health.online ? 'online' : 'offline'} (${health.base})`);

if (!dryRun) {
  const brandifyEnv = path.join(ROOT, '../rekt_brandify/.env');
  if (!fs.existsSync(brandifyEnv) && !process.env.AGENTCASH_WALLET_BASE64) {
    console.error('CHECKPOINT: No AgentCash wallet configured.');
    console.error('Set AGENTCASH_WALLET_BASE64 or add rekt_brandify/.env — then retry.');
    console.error('Writing dry-run creative instead so the pipeline stays intact.');
    const creative = await generateCreativeFromBrief(brief, { dryRun: true });
    creative.checkpoint = {
      reason: 'missing_agentcash_wallet',
      next: 'Top up / configure wallet, re-run without --dry-run',
    };
    writeJson(path.join(dayDir(day, week), 'creative.json'), creative);
    process.exit(2);
  }
}

try {
  console.log(`${dryRun ? 'Dry-run' : 'Live'} generate for day-${padDay(day)}…`);
  console.log(`Category: ${brief.template_category}`);
  const creative = await generateCreativeFromBrief(brief, { dryRun });
  creative.week = week;
  creative.day = day;
  creative.generated_at = new Date().toISOString();
  ensureDir(dayDir(day, week));
  writeJson(path.join(dayDir(day, week), 'creative.json'), creative);
  console.log(`Template: ${creative.template.id} (${creative.template.category})`);
  if (creative.brandify?.generatedImageUrl) {
    console.log(`Image: ${creative.brandify.generatedImageUrl}`);
  }
  if (creative.caption) {
    console.log(`Caption: ${creative.caption.top_text || ''} / ${creative.caption.bottom_text || ''}`);
  }
  if (creative.meme?.path) {
    console.log(`Final meme (captions burned): ${creative.meme.path}`);
  }
  console.log(`Wrote packages/${week}/day-${padDay(day)}/creative.json`);
} catch (err) {
  const msg = err?.message || String(err);
  console.error('Generate failed:', msg);
  if (/insufficient|balance|402|settlement|wallet/i.test(msg)) {
    console.error('\nCHECKPOINT: AgentCash balance / payment failed.');
    console.error('Preserve this brief. Top up USDC, then re-run generate-day.');
    writeJson(path.join(dayDir(day, week), 'creative.json'), {
      error: msg,
      checkpoint: true,
      day,
      failed_at: new Date().toISOString(),
    });
    process.exit(3);
  }
  process.exit(1);
}

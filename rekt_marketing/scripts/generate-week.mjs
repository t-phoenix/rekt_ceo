#!/usr/bin/env node
/**
 * Loop days 1..7: inject → generate.
 *
 * Usage:
 *   node scripts/generate-week.mjs
 *   node scripts/generate-week.mjs --dry-run
 *   node scripts/generate-week.mjs --from 3 --to 7
 */
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

const dryRun = process.argv.includes('--dry-run');
const from = Number(arg('from', '1'));
const to = Number(arg('to', '7'));
const week = arg('week', 'week-01');

function run(script, day) {
  const args = [path.join(__dirname, script), '--day', String(day), '--week', week];
  if (dryRun && script === 'generate-day.mjs') args.push('--dry-run');
  const r = spawnSync(process.execPath, args, { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  return r.status ?? 1;
}

for (let day = from; day <= to; day++) {
  console.log(`\n======== DAY ${day} ========`);
  let code = run('inject-trend.mjs', day);
  if (code !== 0) process.exit(code);
  code = run('generate-day.mjs', day);
  if (code !== 0) {
    console.error(`Stopped at day ${day} (exit ${code}). Fix checkpoint then resume with --from ${day}`);
    process.exit(code);
  }
  code = run('export-posts.mjs', day);
  if (code !== 0) process.exit(code);
}

console.log('\nWeek batch complete.');

#!/usr/bin/env node
/**
 * Preview package copy + media (no network write).
 *
 *   node scripts/publish/preview.mjs --week campaign-week-01 --day 5 --channel x
 */
import { loadEnv, arg } from '../lib/env.mjs';
import { loadPostPackage, previewPackage } from '../lib/post-package.mjs';
import { getChannelStatus } from '../lib/publish-ledger.mjs';

loadEnv();

const week = arg('week', 'campaign-week-01');
const day = Number(arg('day', '1'));
const channel = arg('channel', 'x');

if (!day) {
  console.error('Usage: node scripts/publish/preview.mjs --week campaign-week-01 --day 5 [--channel x|linkedin]');
  process.exit(1);
}

const pkg = loadPostPackage(day, week);
const preview = previewPackage(pkg, channel);
const ledger = getChannelStatus(week, day, channel === 'linkedin' ? 'linkedin' : 'x');

console.log(JSON.stringify({ ...preview, ledgerStatus: ledger }, null, 2));

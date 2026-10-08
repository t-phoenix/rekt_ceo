#!/usr/bin/env node
/**
 * Publish ledger status — how many posted, what's next.
 *
 *   node scripts/publish/status.mjs
 *   node scripts/publish/status.mjs --week campaign-week-01
 *   node scripts/publish/status.mjs --audit-x   # twitterapi.io last tweets
 */
import { loadEnv, arg, hasFlag } from '../lib/env.mjs';
import {
  listTracks,
  summarizeTrack,
  readLedger,
} from '../lib/publish-ledger.mjs';

loadEnv();

const weekFilter = arg('week', null);
const tracks = weekFilter ? [weekFilter] : listTracks();

if (!tracks.length) {
  console.log('No package tracks found under packages/');
  process.exit(0);
}

const ledger = readLedger();
console.log(`Publish ledger (updated ${ledger.updatedAt || 'never'})\n`);

for (const week of tracks) {
  const s = summarizeTrack(week);
  console.log(`══ ${week} ══`);
  console.log(`  Packages with POST.md: ${s.totalReady}`);
  console.log(`  X posted:       ${s.xPosted}  (remaining ${s.xRemaining})`);
  console.log(`  LinkedIn posted:${s.linkedinPosted}  (remaining ${s.linkedinRemaining})`);
  if (s.nextX) {
    console.log(`  Next X:         day-${s.nextX.dayKey}  [${s.nextX.status}]`);
  } else {
    console.log('  Next X:         (all posted or none ready)');
  }
  if (s.nextLinkedin) {
    console.log(`  Next LinkedIn:  day-${s.nextLinkedin.dayKey}  [${s.nextLinkedin.status}]`);
  } else {
    console.log('  Next LinkedIn:  (all posted or none ready)');
  }
  if (s.rows.length) {
    console.log('  Days:');
    for (const r of s.rows) {
      console.log(
        `    day-${r.dayKey}  x=${r.x.padEnd(8)} li=${r.linkedin.padEnd(8)}` +
          (r.xUrl ? `  ${r.xUrl}` : ''),
      );
    }
  }
  console.log('');
}

if (hasFlag('audit-x')) {
  try {
    const { listRecentTweets } = await import('../lib/x-read.mjs');
    const { xPostUser } = await import('../lib/x-client.mjs');
    const tweets = await listRecentTweets(xPostUser(), 5);
    console.log(`Recent @${xPostUser()} tweets (twitterapi.io):`);
    for (const t of tweets) {
      console.log(`  - ${t.createdAt || '?'}  ${(t.text || '').slice(0, 80).replace(/\n/g, ' ')}`);
      if (t.url) console.log(`    ${t.url}`);
    }
  } catch (e) {
    console.error('audit-x failed:', e.message);
    process.exitCode = 1;
  }
}

if (hasFlag('audit-linkedin')) {
  try {
    const { auditRektCeoLinkedin } = await import('../lib/linkedin-read.mjs');
    const data = await auditRektCeoLinkedin(5);
    console.log('\nLinkedIn company feed (StableSocial):');
    console.log(JSON.stringify(data, null, 2).slice(0, 2000));
  } catch (e) {
    console.error('audit-linkedin failed:', e.message);
    process.exitCode = 1;
  }
}

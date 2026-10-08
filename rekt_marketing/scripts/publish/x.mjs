#!/usr/bin/env node
/**
 * Publish a package day to X (@rekt_ceo).
 * Default is dry-run. Live post requires --confirm.
 *
 *   node scripts/publish/x.mjs --week campaign-week-01 --day 5
 *   node scripts/publish/x.mjs --week campaign-week-01 --day 5 --confirm
 *   node scripts/publish/x.mjs --week campaign-week-01 --day 5 --confirm --no-media
 *   node scripts/publish/x.mjs --week campaign-week-01 --day 5 --confirm --with-reply
 */
import { loadEnv, arg, hasFlag } from '../lib/env.mjs';
import { loadPostPackage, previewPackage } from '../lib/post-package.mjs';
import { getChannelStatus, setChannelStatus } from '../lib/publish-ledger.mjs';
import { createTweet, getXMe, xPostUser } from '../lib/x-client.mjs';
import { sharePostToTelegram } from '../lib/telegram-notify.mjs';

loadEnv();

const week = arg('week', 'campaign-week-01');
const day = Number(arg('day', ''));
const confirm = hasFlag('confirm');
const noMedia = hasFlag('no-media');
const withReply = hasFlag('with-reply');
const force = hasFlag('force');
const noTelegram = hasFlag('no-telegram');

if (!day) {
  console.error('Usage: node scripts/publish/x.mjs --week campaign-week-01 --day N [--confirm]');
  process.exit(1);
}

const pkg = loadPostPackage(day, week);
const preview = previewPackage(pkg, 'x');
const existing = getChannelStatus(week, day, 'x');

console.log(`Track: ${week} day-${preview.day.toString().padStart(2, '0')}`);
console.log(`Channel: X (@${xPostUser()})`);
console.log(`Ledger: ${existing.status}${existing.url ? ` → ${existing.url}` : ''}`);
console.log(`Chars: ${preview.charCount}`);
console.log(`Media: ${preview.mediaRelative || '(none)'}`);
console.log('--- text ---');
console.log(preview.text);
console.log('------------');

if (existing.status === 'posted' && !force) {
  console.error('Already posted. Use --force to post again (will create a duplicate).');
  process.exit(1);
}

if (!confirm) {
  console.log('\nDry-run only. Re-run with --confirm to publish.');
  process.exit(0);
}

try {
  const me = await getXMe();
  console.log(`Authenticated as @${me?.data?.username || '?'}`);

  const mediaPath = noMedia ? null : preview.mediaPath;
  const result = await createTweet({ text: preview.text, mediaPath });
  console.log(`Posted: ${result.url || result.id}`);

  setChannelStatus(week, day, 'x', {
    status: 'posted',
    id: result.id,
    url: result.url,
    postedAt: new Date().toISOString(),
    media: mediaPath ? preview.mediaRelative : null,
  });

  if (withReply && preview.reply) {
    const reply = await createTweet({
      text: preview.reply,
      replyTo: result.id,
    });
    console.log(`Reply: ${reply.url || reply.id}`);
    setChannelStatus(week, day, 'x', {
      replyId: reply.id,
      replyUrl: reply.url,
    });
  }

  if (!noTelegram && result.url) {
    try {
      const tg = await sharePostToTelegram({
        channel: 'x',
        url: result.url,
        week,
        day,
      });
      if (tg.skipped) {
        console.log(`Telegram share skipped: ${tg.reason}`);
      } else {
        console.log(`Telegram: message ${tg.messageId}`);
        setChannelStatus(week, day, 'x', {
          telegram: {
            status: 'shared',
            messageId: tg.messageId,
            sharedAt: new Date().toISOString(),
            chatId: tg.chatId,
          },
        });
      }
    } catch (tgErr) {
      console.error(`Telegram share failed: ${tgErr.message || tgErr}`);
      setChannelStatus(week, day, 'x', {
        telegram: {
          status: 'failed',
          error: String(tgErr.message || tgErr).slice(0, 300),
          failedAt: new Date().toISOString(),
        },
      });
    }
  }
} catch (e) {
  setChannelStatus(week, day, 'x', {
    status: 'failed',
    error: String(e.message || e).slice(0, 500),
    failedAt: new Date().toISOString(),
  });
  console.error(e.message || e);
  process.exit(1);
}

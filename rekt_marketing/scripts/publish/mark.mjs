#!/usr/bin/env node
/**
 * Manually update publish ledger (e.g. posted outside the CLI).
 *
 *   node scripts/publish/mark.mjs --week campaign-week-01 --day 5 --channel x --status posted --url 'https://…'
 *   node scripts/publish/mark.mjs --week campaign-week-01 --day 2 --channel linkedin --status skipped
 *   node scripts/publish/mark.mjs --week campaign-week-02 --day 3 --channel x --status posted --url 'https://…' --share-telegram
 */
import { loadEnv, arg, hasFlag } from '../lib/env.mjs';
import { setChannelStatus, CHANNELS, STATUSES } from '../lib/publish-ledger.mjs';
import { sharePostToTelegram } from '../lib/telegram-notify.mjs';

loadEnv();

const week = arg('week', 'campaign-week-01');
const day = Number(arg('day', ''));
const channel = arg('channel', 'x');
const status = arg('status', 'posted');
const url = arg('url', null);
const shareTelegram = hasFlag('share-telegram');

if (!day || !CHANNELS.includes(channel) || !STATUSES.includes(status)) {
  console.error(
    'Usage: node scripts/publish/mark.mjs --week W --day N --channel x|linkedin --status pending|posted|skipped|failed [--url URL] [--share-telegram]',
  );
  process.exit(1);
}

const patch = {
  status,
  markedAt: new Date().toISOString(),
  manual: true,
};
if (url) patch.url = url;
if (status === 'posted' && !patch.postedAt) patch.postedAt = new Date().toISOString();

const entry = setChannelStatus(week, day, channel, patch);
console.log(JSON.stringify({ week, day, channel, entry }, null, 2));

if (shareTelegram && status === 'posted' && (url || entry.url)) {
  try {
    const tg = await sharePostToTelegram({
      channel,
      url: url || entry.url,
      week,
      day,
      force: true,
    });
    if (tg.skipped) {
      console.log(`Telegram share skipped: ${tg.reason}`);
    } else {
      console.log(`Telegram: message ${tg.messageId}`);
      setChannelStatus(week, day, channel, {
        telegram: {
          status: 'shared',
          messageId: tg.messageId,
          sharedAt: new Date().toISOString(),
          chatId: tg.chatId,
        },
      });
    }
  } catch (e) {
    console.error(`Telegram share failed: ${e.message || e}`);
    process.exit(1);
  }
}
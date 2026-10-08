#!/usr/bin/env node
/**
 * Share a published post link into the Rekt CEO Telegram group.
 *
 *   node scripts/publish/telegram.mjs --probe
 *   node scripts/publish/telegram.mjs --week campaign-week-02 --day 3 --channel x
 *   node scripts/publish/telegram.mjs --url 'https://x.com/…' --channel x --label 'campaign-week-02 day-03'
 *   node scripts/publish/telegram.mjs --week campaign-week-02 --day 3 --channel x --confirm
 *
 * Default is dry-run (prints message). Live send requires --confirm.
 */
import { loadEnv, arg, hasFlag } from '../lib/env.mjs';
import { getChannelStatus, setChannelStatus } from '../lib/publish-ledger.mjs';
import { padDay } from '../lib/shared.mjs';
import {
  probeTelegram,
  formatShareMessage,
  sharePostToTelegram,
  telegramConfig,
} from '../lib/telegram-notify.mjs';

loadEnv();

const probe = hasFlag('probe');
const confirm = hasFlag('confirm');
const force = hasFlag('force');
const week = arg('week', null);
const day = arg('day', null) != null ? Number(arg('day')) : null;
const channel = arg('channel', 'x');
const urlArg = arg('url', null);
const label = arg('label', null);

if (probe) {
  try {
    const r = await probeTelegram();
    console.log(JSON.stringify(r, null, 2));
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    console.error(e.message || e);
    process.exit(1);
  }
}

let url = urlArg;
const resolvedWeek = week;
const resolvedDay = day;

if (!url && week && day) {
  const st = getChannelStatus(week, day, channel);
  url = st.url || null;
  if (!url) {
    console.error(
      `No ${channel} URL in ledger for ${week} day-${padDay(day)} (status=${st.status}). Pass --url or publish first.`,
    );
    process.exit(1);
  }
  if (st.telegram?.messageId && !force) {
    console.error(
      `Already shared to Telegram (message ${st.telegram.messageId}). Use --force to send again.`,
    );
    process.exit(1);
  }
}

if (!url) {
  console.error(
    'Usage:\n  --probe\n  --week W --day N --channel x|linkedin [--confirm]\n  --url URL --channel x|linkedin [--confirm]',
  );
  process.exit(1);
}

const text = formatShareMessage({
  channel,
  url,
  week: resolvedWeek,
  day: resolvedDay,
  extra: label,
});
const cfg = telegramConfig();

console.log(`Bot: @${cfg.username || '?'}`);
console.log(`Chat: ${cfg.chatId || '(missing)'}`);
console.log(`Enabled: ${cfg.enabled}`);
console.log('--- message ---');
console.log(text);
console.log('---------------');

if (!confirm) {
  console.log('\nDry-run only. Re-run with --confirm to send.');
  process.exit(0);
}

try {
  const result = await sharePostToTelegram({
    channel,
    url,
    week: resolvedWeek,
    day: resolvedDay,
    extra: label,
    force: true,
  });
  console.log(JSON.stringify(result, null, 2));

  if (resolvedWeek && resolvedDay) {
    setChannelStatus(resolvedWeek, resolvedDay, channel, {
      telegram: {
        status: 'shared',
        messageId: result.messageId,
        sharedAt: new Date().toISOString(),
        chatId: result.chatId,
      },
    });
  }
} catch (e) {
  console.error(e.message || e);
  process.exit(1);
}

/**
 * Notify the Rekt CEO Telegram group when a social post goes live.
 * Reuses Launch Hub bot credentials (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID).
 */
import fs from 'fs';
import path from 'path';
import { ROOT } from './shared.mjs';

const CAMPAIGNS_ENV = path.resolve(ROOT, '../rekt_campaigns/.env');

function parseEnvFile(filePath, allowKeys = null) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    if (allowKeys && !allowKeys.has(k)) continue;
    let v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!(k in process.env) || !process.env[k]) process.env[k] = v;
  }
}

/** Load TELEGRAM_* from marketing .env (via loadEnv) or campaigns .env fallback. */
export function loadTelegramEnv() {
  parseEnvFile(CAMPAIGNS_ENV, new Set([
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'TELEGRAM_BOT_USERNAME',
    'TELEGRAM_SHARE_ENABLED',
  ]));
}

/**
 * Supergroup ids are often stored without the leading minus.
 * Telegram API expects e.g. -1003582781682.
 */
export function normalizeTelegramChatId(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (s.startsWith('-')) return s;
  if (/^100\d{10,}$/.test(s)) return `-${s}`;
  return s;
}

export function telegramConfig() {
  loadTelegramEnv();
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = normalizeTelegramChatId(process.env.TELEGRAM_CHAT_ID);
  const username = (process.env.TELEGRAM_BOT_USERNAME || '').trim().replace(/^@+/, '');
  const enabledRaw = (process.env.TELEGRAM_SHARE_ENABLED || '1').trim().toLowerCase();
  const enabled = !['0', 'false', 'no', 'off'].includes(enabledRaw);
  return { token, chatId, username, enabled, configured: Boolean(token && chatId) };
}

export async function telegramApi(method, body = null) {
  const { token } = telegramConfig();
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN missing');
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(25000),
  });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) {
    throw new Error(json.description || `Telegram ${method} failed (${res.status})`);
  }
  return json.result;
}

export async function probeTelegram() {
  const cfg = telegramConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      error: 'Set TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (marketing .env or rekt_campaigns/.env)',
      cfg: { username: cfg.username || null, chatId: cfg.chatId || null, enabled: cfg.enabled },
    };
  }
  const me = await telegramApi('getMe');
  const chat = await telegramApi('getChat', { chat_id: cfg.chatId });
  return {
    ok: true,
    bot: { id: me.id, username: me.username, name: me.first_name },
    chat: { id: chat.id, title: chat.title, type: chat.type },
    enabled: cfg.enabled,
  };
}

/**
 * Build a short community CTA with a tappable link.
 */
export function formatShareMessage({
  channel,
  url,
  week = null,
  day = null,
  extra = null,
}) {
  const ch = String(channel || '').toLowerCase();
  const platform = ch === 'linkedin' ? 'LinkedIn' : ch === 'x' ? 'X' : (channel || 'social');
  const lines = [
    `🆕 New Rekt CEO post on ${platform}`,
    '',
    'Tap in — like · reply · quote · share so the timeline moves.',
    '',
    url,
  ];
  if (week != null && day != null) {
    lines.push('', `${week} · day-${String(day).padStart(2, '0')}`);
  }
  if (extra) lines.push('', String(extra));
  return lines.join('\n');
}

/**
 * Post a message into the configured group.
 * @returns {{ messageId, chatId, text }}
 */
export async function sendTelegramMessage(text, { disablePreview = false } = {}) {
  const cfg = telegramConfig();
  if (!cfg.configured) {
    throw new Error('Telegram not configured (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)');
  }
  const result = await telegramApi('sendMessage', {
    chat_id: cfg.chatId,
    text,
    disable_web_page_preview: Boolean(disablePreview),
    link_preview_options: { is_disabled: Boolean(disablePreview) },
  });
  return {
    messageId: result.message_id,
    chatId: result.chat?.id ?? cfg.chatId,
    text,
  };
}

/**
 * Share a published post URL into the TG group (no-op if disabled / missing config / no url).
 */
export async function sharePostToTelegram({
  channel,
  url,
  week = null,
  day = null,
  extra = null,
  force = false,
}) {
  const cfg = telegramConfig();
  if (!url) return { skipped: true, reason: 'no_url' };
  if (!cfg.configured) return { skipped: true, reason: 'not_configured' };
  if (!cfg.enabled && !force) return { skipped: true, reason: 'disabled' };

  const text = formatShareMessage({ channel, url, week, day, extra });
  const sent = await sendTelegramMessage(text);
  return {
    skipped: false,
    ...sent,
    channel,
    url,
  };
}

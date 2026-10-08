/**
 * twitterapi.io read helpers — verify / audit @rekt_ceo posts (not for writing).
 */
import { loadEnv } from './env.mjs';
import { xPostUser } from './x-client.mjs';

loadEnv();

function key() {
  return process.env.TWITTERAPI_IO_KEY || '';
}

function base() {
  return (process.env.TWITTERAPI_IO_BASE || 'https://api.twitterapi.io').replace(/\/$/, '');
}

async function twFetch(pathname, params = {}) {
  if (!key()) throw new Error('TWITTERAPI_IO_KEY missing in .env');
  const u = new URL(`${base()}${pathname}`);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') u.searchParams.set(k, String(v));
  }
  const res = await fetch(u, { headers: { 'X-API-Key': key() } });
  const text = await res.text();
  if (!res.ok) throw new Error(`twitterapi.io ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

export async function getUserInfo(username = xPostUser()) {
  return twFetch('/twitter/user/info', { userName: username.replace(/^@/, '') });
}

export async function getLastTweets(username = xPostUser(), cursor = '') {
  const params = { userName: username.replace(/^@/, '') };
  if (cursor) params.cursor = cursor;
  return twFetch('/twitter/user/last_tweets', params);
}

export async function listRecentTweets(username = xPostUser(), limit = 10) {
  const data = await getLastTweets(username);
  const tweets =
    data.tweets ||
    data.data?.tweets ||
    data.data ||
    [];
  const list = Array.isArray(tweets) ? tweets : [];
  return list.slice(0, limit).map((t) => ({
    id: t.id || t.id_str,
    text: t.text || t.full_text || '',
    createdAt: t.createdAt || t.created_at || null,
    url: t.url || t.twitterUrl || (t.id ? `https://x.com/${username}/status/${t.id}` : null),
    likeCount: t.likeCount ?? t.favorite_count ?? null,
    retweetCount: t.retweetCount ?? t.retweet_count ?? null,
  }));
}

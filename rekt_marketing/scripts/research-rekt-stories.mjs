#!/usr/bin/env node
/**
 * Fetch real "rekt story" posts via X advanced search.
 * Credentials: rekt_marketing/.env only — never log the API key.
 *
 * Usage: node scripts/research-rekt-stories.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'research/rekt-stories');
const RAW = path.join(OUT, 'raw');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('Missing rekt_marketing/.env — configure the search key locally');
  }
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!(k in process.env)) process.env[k] = v;
  }
}

loadEnv();

const blipbird = process.env.REKT_STORY_PROVIDER === 'blipbird';
const keyName = blipbird ? 'BLIPBIRD_API_KEY' : 'TWITTERAPI_IO_KEY';
const KEY = process.env[keyName]?.trim();
if (!KEY) throw new Error(`${keyName} missing in .env`);
const BASE = blipbird
  ? 'https://api.blipbird.com'
  : (process.env.TWITTERAPI_IO_BASE || 'https://api.twitterapi.io').replace(/\/$/, '');
const provider = blipbird ? 'Blipbird' : 'twitterapi.io';
let successfulSearches = 0;

const QUERIES = [
  '("got rekt" OR "I got rekt" OR "im rekt" OR "I\'m rekt") (lost OR bag OR liquidat OR portfolio OR ape) lang:en -is:retweet',
  '("rekt me" OR "got rekt hard" OR "completely rekt") (crypto OR bitcoin OR eth OR sol OR meme) lang:en -is:retweet',
  '("lost everything" OR "down 90%" OR "down 99%") (crypto OR bags OR altcoin) (story OR learned OR never) lang:en -is:retweet',
  '("my bags" OR "holding bags") (rekt OR cope OR ngmi) lang:en -is:retweet',
  'rekt (story OR "from rekt" OR "was rekt") (CEO OR comeback OR learned OR still here) lang:en -is:retweet',
];

async function advancedSearch(query, queryType = 'Latest', cursor = '') {
  const params = new URLSearchParams({ query, queryType });
  if (cursor) params.set('cursor', cursor);
  const url = `${BASE}/twitter/tweet/advanced_search?${params}`;
  const res = await fetch(url, { headers: { 'X-API-Key': KEY }, redirect: 'error' });
  if (!res.ok) throw new Error(`${provider} search returned HTTP ${res.status}`);
  const page = await res.json();
  if (!Array.isArray(page?.tweets)) throw new Error('Invalid search result');
  successfulSearches += 1;
  return page;
}

function storyScore(t) {
  const text = String(t.text || '').toLowerCase();
  let score = 0;
  const boosts = [
    [/\bi\b/, 2],
    [/got rekt|i'?m rekt|im rekt|was rekt/, 5],
    [/lost|liquidat|wiped|zeroed|bag/, 2],
    [/story|learned|comeback|never again|still here/, 3],
    [/portfolio|ape[sd]?|fomo|leverage/, 1],
    [/http/, -1],
  ];
  for (const [re, n] of boosts) if (re.test(text)) score += n;
  if ((t.likeCount || 0) > 10) score += 1;
  if ((t.likeCount || 0) > 100) score += 2;
  if ((text.match(/\n/g) || []).length >= 2) score += 2; // multi-line story vibes
  if (text.length > 120) score += 1;
  if (t.isReply) score -= 2;
  return score;
}

function normalize(t) {
  return {
    id: t.id,
    url: t.url || t.twitterUrl || `https://x.com/i/status/${t.id}`,
    text: t.text || '',
    createdAt: t.createdAt,
    lang: t.lang,
    likeCount: t.likeCount ?? 0,
    retweetCount: t.retweetCount ?? 0,
    replyCount: t.replyCount ?? 0,
    quoteCount: t.quoteCount ?? 0,
    viewCount: t.viewCount ?? 0,
    isReply: Boolean(t.isReply),
    author: {
      userName: t.author?.userName,
      name: t.author?.name,
      id: t.author?.id,
      followers: t.author?.followers || t.author?.followersCount,
    },
    storyScore: storyScore(t),
  };
}

fs.mkdirSync(RAW, { recursive: true });

const all = new Map();
for (const query of QUERIES) {
  console.log('Query:', query.slice(0, 80) + '…');
  try {
    const data = await advancedSearch(query, 'Latest');
    const slug = Buffer.from(query).toString('base64url').slice(0, 24);
    fs.writeFileSync(path.join(RAW, `search-${slug}.json`), JSON.stringify(data, null, 2));
    const tweets = Array.isArray(data.tweets) ? data.tweets : [];
    console.log(`  → ${tweets.length} tweets`);
    for (const t of tweets) {
      if (!t?.id) continue;
      const n = normalize(t);
      const prev = all.get(n.id);
      if (!prev || n.storyScore > prev.storyScore) all.set(n.id, n);
    }
  } catch (err) {
    console.error('  FAIL:', err.message);
  }
  await new Promise((r) => setTimeout(r, 400));
}

// Also pull Top results for the strongest story query
try {
  const topQ = QUERIES[0];
  console.log('Top query…');
  const data = await advancedSearch(topQ, 'Top');
  fs.writeFileSync(path.join(RAW, 'search-top-primary.json'), JSON.stringify(data, null, 2));
  for (const t of data.tweets || []) {
    if (!t?.id) continue;
    const n = normalize(t);
    const prev = all.get(n.id);
    if (!prev || n.storyScore > prev.storyScore) all.set(n.id, { ...n, sourceRank: 'Top' });
  }
} catch (err) {
  console.error('Top FAIL:', err.message);
}

if (!successfulSearches) {
  throw new Error('All story searches failed. Existing corpus and screenshot targets left untouched.');
}

const ranked = [...all.values()].sort((a, b) => b.storyScore - a.storyScore || b.likeCount - a.likeCount);
const stories = ranked.filter((t) => t.storyScore >= 5).slice(0, 40);
const screenshotTargets = stories.filter((t) => !t.isReply).slice(0, 12);

const corpus = {
  gatheredAt: new Date().toISOString(),
  source: `${provider} advanced_search`,
  queryCount: QUERIES.length,
  uniqueTweets: ranked.length,
  storyCandidates: stories.length,
  stories,
  screenshotTargets: screenshotTargets.map((t) => ({ id: t.id, url: t.url, storyScore: t.storyScore })),
};

fs.writeFileSync(path.join(OUT, 'corpus.json'), JSON.stringify(corpus, null, 2));
fs.writeFileSync(
  path.join(OUT, 'screenshot-targets.json'),
  JSON.stringify(screenshotTargets, null, 2),
);

console.log(`Unique: ${ranked.length} | Stories: ${stories.length} | Screenshot targets: ${screenshotTargets.length}`);
console.log(`Wrote ${path.relative(ROOT, path.join(OUT, 'corpus.json'))}`);

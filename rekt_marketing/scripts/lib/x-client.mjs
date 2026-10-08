/**
 * Official X API v2 — OAuth 2.0 PKCE user-context for @rekt_ceo posting.
 * Tokens stored in rekt_marketing/.secrets/x-token.json (gitignored).
 */
import fs from 'fs';
import crypto from 'crypto';
import http from 'http';
import { URL } from 'url';
import { loadEnv, secretsPath, SECRETS_DIR } from './env.mjs';
import { ensureDir } from './shared.mjs';

loadEnv();

const X_AUTHORIZE = 'https://x.com/i/oauth2/authorize';
const X_TOKEN = 'https://api.twitter.com/2/oauth2/token';
const X_API = 'https://api.x.com/2';
const X_UPLOAD = 'https://api.x.com/2/media/upload';

/** media.write is required for creatives — tweet.write alone posts text only. */
const SCOPES = [
  'tweet.read',
  'tweet.write',
  'users.read',
  'offline.access',
  'media.write',
].join(' ');

export function xTokenHasMediaWrite(tok = null) {
  const t = tok || readXToken();
  const scope = String(t?.scope || '');
  return /\bmedia\.write\b/.test(scope);
}

function clientId() {
  return process.env.X_CLIENT_ID || '';
}
function clientSecret() {
  return process.env.X_CLIENT_SECRET || '';
}
export function xRedirectUri() {
  return process.env.X_REDIRECT_URI || 'http://127.0.0.1:8787/callback/x';
}
export function xPostUser() {
  return (process.env.X_POST_USER || 'rekt_ceo').replace(/^@/, '');
}

function tokenFile() {
  return secretsPath('x-token.json');
}

export function readXToken() {
  const p = tokenFile();
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function writeXToken(data) {
  ensureDir(SECRETS_DIR);
  fs.writeFileSync(tokenFile(), JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
}

function basicAuthHeader() {
  if (!clientSecret()) return null;
  const raw = `${clientId()}:${clientSecret()}`;
  return `Basic ${Buffer.from(raw).toString('base64')}`;
}

function pkce() {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export function buildXAuthorizeUrl(state, challenge) {
  if (!clientId()) throw new Error('X_CLIENT_ID missing in .env');
  const u = new URL(X_AUTHORIZE);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('client_id', clientId());
  u.searchParams.set('redirect_uri', xRedirectUri());
  u.searchParams.set('scope', SCOPES);
  u.searchParams.set('state', state);
  u.searchParams.set('code_challenge', challenge);
  u.searchParams.set('code_challenge_method', 'S256');
  return u.toString();
}

export async function exchangeXCode(code, verifier) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: xRedirectUri(),
    code_verifier: verifier,
    client_id: clientId(),
  });
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  const basic = basicAuthHeader();
  if (basic) headers.Authorization = basic;
  const res = await fetch(X_TOKEN, { method: 'POST', headers, body });
  const text = await res.text();
  if (!res.ok) throw new Error(`X token exchange ${res.status}: ${text.slice(0, 400)}`);
  const json = JSON.parse(text);
  const saved = {
    access_token: json.access_token,
    refresh_token: json.refresh_token || null,
    expires_at: Date.now() + (json.expires_in || 7200) * 1000 - 60_000,
    scope: json.scope || SCOPES,
    token_type: json.token_type || 'bearer',
    savedAt: new Date().toISOString(),
  };
  writeXToken(saved);
  return saved;
}

export async function refreshXToken() {
  const cur = readXToken();
  if (!cur?.refresh_token) throw new Error('No X refresh_token — run: npm run auth:x');
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: cur.refresh_token,
    client_id: clientId(),
  });
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  const basic = basicAuthHeader();
  if (basic) headers.Authorization = basic;
  const res = await fetch(X_TOKEN, { method: 'POST', headers, body });
  const text = await res.text();
  if (!res.ok) throw new Error(`X refresh ${res.status}: ${text.slice(0, 400)}`);
  const json = JSON.parse(text);
  const saved = {
    ...cur,
    access_token: json.access_token,
    refresh_token: json.refresh_token || cur.refresh_token,
    expires_at: Date.now() + (json.expires_in || 7200) * 1000 - 60_000,
    scope: json.scope || cur.scope,
    savedAt: new Date().toISOString(),
  };
  writeXToken(saved);
  return saved;
}

export async function getXAccessToken() {
  let tok = readXToken();
  if (!tok?.access_token) throw new Error('Not authenticated — run: npm run auth:x');
  if (tok.expires_at && Date.now() > tok.expires_at) {
    tok = await refreshXToken();
  }
  return tok.access_token;
}

async function xFetch(pathname, { method = 'GET', body, headers = {} } = {}) {
  const token = await getXAccessToken();
  const res = await fetch(`${X_API}${pathname}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`X API ${method} ${pathname} ${res.status}: ${text.slice(0, 500)}`);
  }
  return json;
}

export async function getXMe() {
  return xFetch('/users/me?user.fields=username,name');
}

/**
 * Upload image via X API v2 one-shot multipart (requires media.write).
 * Larger video/GIF should use /initialize + /{id}/append + /{id}/finalize.
 */
export async function uploadXMedia(filePath) {
  if (!fs.existsSync(filePath)) throw new Error(`Media not found: ${filePath}`);
  if (!xTokenHasMediaWrite()) {
    throw new Error(
      'X token is missing media.write scope (current: ' +
        (readXToken()?.scope || 'none') +
        ').\nRe-run: npm run auth:x  — approve again as @rekt_ceo so creatives can upload.',
    );
  }

  const token = await getXAccessToken();
  const buf = fs.readFileSync(filePath);
  const mime = guessMime(filePath);
  const category = mime === 'image/gif' ? 'tweet_gif' : 'tweet_image';

  const form = new FormData();
  form.append('media', new Blob([buf], { type: mime }), pathBasename(filePath));
  form.append('media_category', category);
  form.append('media_type', mime);

  const res = await fetch(X_UPLOAD, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(
      `X media upload ${res.status}: ${text.slice(0, 400)}\n` +
        'If 403: re-run npm run auth:x to grant media.write.',
    );
  }
  const json = JSON.parse(text);
  const id = String(json?.data?.id || json?.media_id_string || json?.media_id || '');
  if (!id) throw new Error(`X media upload: no id in ${text.slice(0, 300)}`);
  return id;
}

function pathBasename(p) {
  return p.split(/[/\\]/).pop();
}

function guessMime(p) {
  const ext = p.toLowerCase().split('.').pop();
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'gif') return 'image/gif';
  if (ext === 'webp') return 'image/webp';
  return 'application/octet-stream';
}

export async function createTweet({ text, mediaPath = null, replyTo = null }) {
  if (!text || !String(text).trim()) throw new Error('Tweet text is empty');
  const body = { text: String(text).trim() };
  if (mediaPath) {
    const mediaId = await uploadXMedia(mediaPath);
    body.media = { media_ids: [mediaId] };
  }
  if (replyTo) {
    body.reply = { in_reply_to_tweet_id: String(replyTo) };
  }
  const json = await xFetch('/tweets', { method: 'POST', body });
  const id = json?.data?.id;
  const username = xPostUser();
  return {
    id,
    url: id ? `https://x.com/${username}/status/${id}` : null,
    raw: json,
  };
}

/**
 * Local OAuth callback server for auth:x
 */
export async function runXAuthFlow() {
  if (!clientId()) throw new Error('Set X_CLIENT_ID in rekt_marketing/.env');
  const { verifier, challenge } = pkce();
  const state = crypto.randomBytes(16).toString('hex');
  const redirect = new URL(xRedirectUri());
  const port = Number(redirect.port || 8787);

  const authUrl = buildXAuthorizeUrl(state, challenge);
  console.log('\n=== X OAuth ===');
  console.log('Portal Callback URI must be EXACTLY:');
  console.log('  %s', xRedirectUri());
  console.log('(X Developer Portal → App → User authentication settings)');
  console.log('\nOpen this URL in a browser (log in as @%s):\n\n%s\n', xPostUser(), authUrl);
  console.log('Keep this terminal open — after you Approve, X redirects to:');
  console.log('  %s', xRedirectUri());
  console.log('Scopes requested: %s', SCOPES);
  console.log('(media.write is required to attach posters / memes)\n');
  console.log('Listening for callback on %s', xRedirectUri());

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const u = new URL(req.url, `http://127.0.0.1:${port}`);
        if (u.pathname !== redirect.pathname) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        if (u.searchParams.get('state') !== state) {
          res.writeHead(400);
          res.end('State mismatch');
          reject(new Error('OAuth state mismatch'));
          server.close();
          return;
        }
        const err = u.searchParams.get('error');
        if (err) {
          res.writeHead(400);
          res.end(`Error: ${err}`);
          reject(new Error(err));
          server.close();
          return;
        }
        const c = u.searchParams.get('code');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<html><body><h1>X connected</h1><p>You can close this tab.</p></body></html>');
        server.close();
        resolve(c);
      } catch (e) {
        reject(e);
        server.close();
      }
    });
    server.listen(port, '127.0.0.1', () => {
      console.log(`Listening for callback on ${xRedirectUri()}`);
    });
    setTimeout(() => {
      server.close();
      reject(new Error('OAuth timed out after 5 minutes'));
    }, 5 * 60 * 1000);
  });

  const tok = await exchangeXCode(code, verifier);
  const me = await getXMe();
  const username = me?.data?.username;
  if (username && username.toLowerCase() !== xPostUser().toLowerCase()) {
    console.warn(
      `Warning: authenticated as @${username}, but X_POST_USER=${xPostUser()}. Posts will go to @${username}.`,
    );
  }
  writeXToken({ ...tok, username: username || null, userId: me?.data?.id || null });
  console.log(`Saved token for @${username || '?'} → .secrets/x-token.json`);
  return me;
}

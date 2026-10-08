#!/usr/bin/env node
import { loadEnv } from '../lib/env.mjs';
loadEnv();
import crypto from 'crypto';
import { buildXAuthorizeUrl, xRedirectUri } from '../lib/x-client.mjs';
import { buildLiAuthorizeUrl, liRedirectUri } from '../lib/linkedin-client.mjs';

const verifier = crypto.randomBytes(32).toString('base64url');
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');

const xUrl = buildXAuthorizeUrl('debug', challenge);
const xUrlXcom = xUrl.replace('https://twitter.com/', 'https://x.com/');

console.log('=== X ===');
console.log('redirect_uri:', JSON.stringify(xRedirectUri()));
console.log('client_id:', process.env.X_CLIENT_ID);
console.log('scopes: tweet.read tweet.write users.read offline.access');
console.log('url (twitter.com):', xUrl);
console.log('url (x.com):', xUrlXcom);

for (const [label, url] of [
  ['twitter.com', xUrl],
  ['x.com', xUrlXcom],
]) {
  try {
    const res = await fetch(url, {
      redirect: 'manual',
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    console.log(`\n[${label}] status=${res.status} location=${res.headers.get('location')}`);
    const t = await res.text();
    const err =
      t.match(/Something went wrong[\s\S]{0,80}/i) ||
      t.match(/invalid[_\s]?request[\s\S]{0,80}/i) ||
      t.match(/error[^<]{0,120}/i);
    if (err) console.log(`[${label}] err hint:`, err[0].replace(/\s+/g, ' ').slice(0, 200));
    // Detect oauth error pages
    if (/denied|unauthorized|client_id|callback|redirect/i.test(t) && res.status >= 400) {
      console.log(`[${label}] body:`, t.replace(/\s+/g, ' ').slice(0, 300));
    }
  } catch (e) {
    console.log(`[${label}] fetch failed:`, e.message);
  }
}

console.log('\n=== LinkedIn ===');
const liUrl = buildLiAuthorizeUrl('debug');
console.log('redirect_uri:', JSON.stringify(liRedirectUri()));
console.log('client_id:', process.env.LINKEDIN_CLIENT_ID);
console.log('url:', liUrl);
const li = await fetch(liUrl, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0' } });
console.log(`status=${li.status}`);
const liBody = await li.text();
if (/unauthorized_scope|invalid_scope|Bummer|error/i.test(liBody)) {
  const m = liBody.match(/unauthorized_scope_error|invalid_scope|Bummer![\s\S]{0,200}|errorDescription[^"]{0,100}/i);
  console.log('possible LI error:', (m ? m[0] : liBody.slice(0, 200)).replace(/\s+/g, ' '));
}

// Common misconfig checks
console.log('\n=== Checks ===');
const xr = xRedirectUri();
if (xr.includes('localhost')) {
  console.log('WARN: X prefers 127.0.0.1 over localhost for local callbacks');
}
if (!xr.startsWith('http://127.0.0.1:8787/callback/x')) {
  console.log('WARN: redirect URI differs from docs default:', xr);
}
console.log('X_CLIENT_ID length', (process.env.X_CLIENT_ID || '').length, '(OAuth2 Client ID is usually ~25 chars; API Key looks different)');
console.log('Done');

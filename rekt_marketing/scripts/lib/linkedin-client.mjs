/**
 * LinkedIn official API — OAuth 2.0 + organization page posts.
 * Requires Community Management / w_organization_social + page admin role.
 * Tokens: rekt_marketing/.secrets/linkedin-token.json
 */
import fs from 'fs';
import crypto from 'crypto';
import http from 'http';
import { URL } from 'url';
import { loadEnv, secretsPath, SECRETS_DIR } from './env.mjs';
import { ensureDir } from './shared.mjs';

loadEnv();

const LI_AUTH = 'https://www.linkedin.com/oauth/v2/authorization';
const LI_TOKEN = 'https://www.linkedin.com/oauth/v2/accessToken';
const LI_API = 'https://api.linkedin.com';
const LI_VERSION = process.env.LINKEDIN_API_VERSION || '202401';

/** Default includes org posting scopes — require Community Management API product. */
const DEFAULT_SCOPES = [
  'openid',
  'profile',
  'email',
  'w_organization_social',
  'r_organization_social',
].join(' ');

function scopes() {
  return (process.env.LINKEDIN_SCOPES || DEFAULT_SCOPES).trim();
}

function clientId() {
  return process.env.LINKEDIN_CLIENT_ID || '';
}
function clientSecret() {
  return process.env.LINKEDIN_CLIENT_SECRET || '';
}
export function liRedirectUri() {
  return process.env.LINKEDIN_REDIRECT_URI || 'http://127.0.0.1:8787/callback/linkedin';
}
export function liOrgId() {
  return process.env.LINKEDIN_ORG_ID || '';
}
export function liOrgUrn() {
  const id = liOrgId();
  if (!id) throw new Error('LINKEDIN_ORG_ID missing in .env');
  return id.startsWith('urn:') ? id : `urn:li:organization:${id}`;
}

function tokenFile() {
  return secretsPath('linkedin-token.json');
}

export function readLiToken() {
  const p = tokenFile();
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function writeLiToken(data) {
  ensureDir(SECRETS_DIR);
  fs.writeFileSync(tokenFile(), JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
}

export function buildLiAuthorizeUrl(state) {
  if (!clientId()) throw new Error('LINKEDIN_CLIENT_ID missing in .env');
  const u = new URL(LI_AUTH);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('client_id', clientId());
  u.searchParams.set('redirect_uri', liRedirectUri());
  u.searchParams.set('state', state);
  u.searchParams.set('scope', scopes());
  return u.toString();
}

export async function exchangeLiCode(code) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: liRedirectUri(),
    client_id: clientId(),
    client_secret: clientSecret(),
  });
  const res = await fetch(LI_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`LinkedIn token exchange ${res.status}: ${text.slice(0, 400)}`);
  const json = JSON.parse(text);
  const saved = {
    access_token: json.access_token,
    refresh_token: json.refresh_token || null,
    expires_at: Date.now() + (json.expires_in || 5184000) * 1000 - 60_000,
    scope: json.scope || scopes(),
    savedAt: new Date().toISOString(),
  };
  writeLiToken(saved);
  return saved;
}

export async function refreshLiToken() {
  const cur = readLiToken();
  if (!cur?.refresh_token) {
    throw new Error('No LinkedIn refresh_token — run: npm run auth:linkedin');
  }
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: cur.refresh_token,
    client_id: clientId(),
    client_secret: clientSecret(),
  });
  const res = await fetch(LI_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`LinkedIn refresh ${res.status}: ${text.slice(0, 400)}`);
  const json = JSON.parse(text);
  const saved = {
    ...cur,
    access_token: json.access_token,
    refresh_token: json.refresh_token || cur.refresh_token,
    expires_at: Date.now() + (json.expires_in || 5184000) * 1000 - 60_000,
    savedAt: new Date().toISOString(),
  };
  writeLiToken(saved);
  return saved;
}

export async function getLiAccessToken() {
  let tok = readLiToken();
  if (!tok?.access_token) throw new Error('Not authenticated — run: npm run auth:linkedin');
  if (tok.expires_at && Date.now() > tok.expires_at && tok.refresh_token) {
    tok = await refreshLiToken();
  }
  return tok.access_token;
}

async function liFetch(pathname, { method = 'GET', body, headers = {} } = {}) {
  const token = await getLiAccessToken();
  const res = await fetch(`${LI_API}${pathname}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'LinkedIn-Version': LI_VERSION,
      'X-Restli-Protocol-Version': '2.0.0',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`LinkedIn ${method} ${pathname} ${res.status}: ${text.slice(0, 500)}`);
  }
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

/** Orgs the member can administer (ACL). */
export async function listAdminOrgs() {
  return liFetch(
    '/rest/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED&count=50',
  );
}

/**
 * Upload image for organization post (initialize → PUT binary → return image URN).
 */
export async function uploadLiImage(filePath, ownerUrn = null) {
  const owner = ownerUrn || liOrgUrn();
  if (!fs.existsSync(filePath)) throw new Error(`Media not found: ${filePath}`);
  const init = await liFetch('/rest/images?action=initializeUpload', {
    method: 'POST',
    body: {
      initializeUploadRequest: {
        owner,
      },
    },
  });
  const value = init?.value || init;
  const uploadUrl = value?.uploadUrl;
  const imageUrn = value?.image;
  if (!uploadUrl || !imageUrn) {
    throw new Error(`LinkedIn image init unexpected: ${JSON.stringify(init).slice(0, 400)}`);
  }
  const buf = fs.readFileSync(filePath);
  const put = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${await getLiAccessToken()}`,
      'Content-Type': guessMime(filePath),
    },
    body: buf,
  });
  if (!put.ok) {
    const t = await put.text();
    throw new Error(`LinkedIn image PUT ${put.status}: ${t.slice(0, 300)}`);
  }
  return imageUrn;
}

function guessMime(p) {
  const ext = p.toLowerCase().split('.').pop();
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'gif') return 'image/gif';
  return 'application/octet-stream';
}

/**
 * Create an organization post.
 */
export async function createOrgPost({ text, mediaPath = null }) {
  if (!text || !String(text).trim()) throw new Error('LinkedIn post text is empty');
  const author = liOrgUrn();
  const body = {
    author,
    commentary: String(text).trim(),
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };
  if (mediaPath) {
    const imageUrn = await uploadLiImage(mediaPath, author);
    body.content = {
      media: {
        id: imageUrn,
      },
    };
  }
  const token = await getLiAccessToken();
  const res = await fetch(`${LI_API}/rest/posts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'LinkedIn-Version': LI_VERSION,
      'X-Restli-Protocol-Version': '2.0.0',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const textBody = await res.text();
  if (!res.ok) {
    throw new Error(`LinkedIn create post ${res.status}: ${textBody.slice(0, 500)}`);
  }
  // Post URN often in x-restli-id header
  const postUrn = res.headers.get('x-restli-id') || res.headers.get('x-linkedin-id') || null;
  let url = null;
  if (postUrn) {
    // urn:li:share:ID or urn:li:ugcPost:ID → activity URL best-effort
    const id = String(postUrn).split(':').pop();
    url = `https://www.linkedin.com/feed/update/${postUrn}`;
    if (/^\d+$/.test(id)) {
      url = `https://www.linkedin.com/feed/update/${encodeURIComponent(postUrn)}`;
    }
  }
  return {
    urn: postUrn,
    url,
    raw: textBody || null,
  };
}

export async function runLiAuthFlow() {
  if (!clientId() || !clientSecret()) {
    throw new Error('Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env');
  }

  // Preflight: LinkedIn returns invalid_scope / unauthorized_scope until Community Management is provisioned
  const scopeStr = scopes();
  if (/\bw_organization_social\b/.test(scopeStr)) {
    const probe = new URL(LI_AUTH);
    probe.searchParams.set('response_type', 'code');
    probe.searchParams.set('client_id', clientId());
    probe.searchParams.set('redirect_uri', liRedirectUri());
    probe.searchParams.set('state', 'probe');
    probe.searchParams.set('scope', scopeStr);
    try {
      const res = await fetch(probe.toString(), { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const html = await res.text();
      if (/invalid_scope_error|unauthorized_scope_error/i.test(html)) {
        throw new Error(
          'LinkedIn scope error: w_organization_social is not available on this app yet.\n' +
            'On a Community-Management-only app, that scope appears only AFTER LinkedIn approves/provisions the product\n' +
            '(Auth → OAuth 2.0 scopes should list w_organization_social / r_organization_social).\n' +
            'Creating the app alone is not enough — wait for approval email, then confirm Products shows Community Management as approved.\n' +
            `Redirect URI must remain: ${liRedirectUri()}`,
        );
      }
    } catch (e) {
      if (/scope error|unauthorized_scope|invalid_scope/i.test(String(e.message || e))) throw e;
      console.warn('Scope preflight skipped:', e.message || e);
    }
  }

  const state = crypto.randomBytes(16).toString('hex');
  const redirect = new URL(liRedirectUri());
  const port = Number(redirect.port || 8787);
  const authUrl = buildLiAuthorizeUrl(state);
  console.log('\n=== LinkedIn OAuth ===');
  console.log('Portal Authorized redirect URL must be EXACTLY:');
  console.log('  %s', liRedirectUri());
  console.log('(LinkedIn Developers → THIS Community Management app → Auth → Authorized redirect URLs)');
  console.log('\nOpen this URL (log in as a Rekt CEO Page admin):\n\n%s\n', authUrl);
  console.log('Keep this terminal open until the browser redirects back.');
  console.log('If LinkedIn says redirect_uri mismatch: add the exact URL above to the portal, Save, then re-run auth:linkedin.\n');
  console.log('Listening for callback on %s', liRedirectUri());

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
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
          reject(new Error(`${err}: ${u.searchParams.get('error_description') || ''}`));
          server.close();
          return;
        }
        const c = u.searchParams.get('code');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<html><body><h1>LinkedIn connected</h1><p>You can close this tab.</p></body></html>');
        server.close();
        resolve(c);
      } catch (e) {
        reject(e);
        server.close();
      }
    });
    server.listen(port, '127.0.0.1', () => {
      console.log(`Listening for callback on ${liRedirectUri()}`);
    });
    setTimeout(() => {
      server.close();
      reject(new Error('OAuth timed out after 5 minutes'));
    }, 5 * 60 * 1000);
  });

  await exchangeLiCode(code);
  console.log('Saved LinkedIn token → .secrets/linkedin-token.json');
  if (liOrgId()) {
    console.log(`Configured org: ${liOrgUrn()}`);
  } else {
    console.log('Set LINKEDIN_ORG_ID in .env (numeric company page id).');
    try {
      const orgs = await listAdminOrgs();
      console.log('Admin orgs ACL sample:', JSON.stringify(orgs, null, 2).slice(0, 1500));
    } catch (e) {
      console.warn('Could not list admin orgs:', e.message);
    }
  }
}

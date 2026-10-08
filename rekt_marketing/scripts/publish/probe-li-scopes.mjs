#!/usr/bin/env node
import { loadEnv } from '../lib/env.mjs';
loadEnv();

const clientId = process.env.LINKEDIN_CLIENT_ID;
const redirect = process.env.LINKEDIN_REDIRECT_URI || 'http://127.0.0.1:8787/callback/linkedin';

async function probe(scopes) {
  const u = new URL('https://www.linkedin.com/oauth/v2/authorization');
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('client_id', clientId);
  u.searchParams.set('redirect_uri', redirect);
  u.searchParams.set('state', 'probe');
  u.searchParams.set('scope', scopes);
  const res = await fetch(u.toString(), { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const t = await res.text();
  console.log(
    JSON.stringify({
      scopes,
      unauthorized: /unauthorized_scope_error/i.test(t),
      bummer: /Bummer/i.test(t),
      title: (t.match(/<title>([^<]+)/) || [,''])[1].replace(/\s+/g, ' ').trim(),
    }),
  );
}

console.log('LINKEDIN_CLIENT_ID=', clientId);
await probe('openid profile email');
await probe('w_organization_social');
await probe('openid profile email w_organization_social');
await probe('openid profile email w_organization_social r_organization_social');

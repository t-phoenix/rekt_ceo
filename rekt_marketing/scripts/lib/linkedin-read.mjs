/**
 * LinkedIn company feed reads via StableSocial (AgentCash / x402).
 * Read-only audit — does not post.
 *
 * Requires: AgentCash CLI available, or AGENTCASH_FETCH_URL override.
 * Falls back to a clear error if unpaid fetch is unavailable.
 */
import { loadEnv } from './env.mjs';
import { spawnSync } from 'child_process';

loadEnv();

const STABLESOCIAL = (process.env.STABLESOCIAL_BASE || 'https://stablesocial.dev').replace(
  /\/$/,
  '',
);

/**
 * Fetch recent company posts.
 * @param {string} handleOrUrl — e.g. "rekt-ceo" or full LinkedIn company URL
 */
export async function fetchCompanyPosts(handleOrUrl, { limit = 10 } = {}) {
  const url = `${STABLESOCIAL}/api/sc/linkedin/company/posts`;
  const body = {
    url: handleOrUrl.includes('linkedin.com')
      ? handleOrUrl
      : `https://www.linkedin.com/company/${handleOrUrl.replace(/^@/, '')}/`,
    limit,
  };

  // Prefer AgentCash fetch CLI when present
  const cli = spawnSync(
    'npx',
    [
      '--yes',
      'agentcash',
      'fetch',
      url,
      '--method',
      'POST',
      '--json',
      JSON.stringify(body),
    ],
    {
      encoding: 'utf8',
      timeout: 120_000,
      env: process.env,
    },
  );

  if (cli.status === 0 && cli.stdout) {
    try {
      return JSON.parse(cli.stdout);
    } catch {
      return { raw: cli.stdout };
    }
  }

  // Direct fetch (will 402 without payment headers — useful for schema errors)
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (res.status === 402) {
    throw new Error(
      'StableSocial requires payment (x402). Use AgentCash (`npx agentcash fetch …`) with a funded wallet, ' +
        `or install/configure AgentCash. CLI stderr: ${(cli.stderr || '').slice(0, 200)}`,
    );
  }
  if (!res.ok) {
    throw new Error(`StableSocial LinkedIn read ${res.status}: ${text.slice(0, 300)}`);
  }
  return JSON.parse(text);
}

export async function auditRektCeoLinkedin(limit = 5) {
  const handle =
    process.env.LINKEDIN_COMPANY_HANDLE ||
    process.env.LINKEDIN_ORG_VANITY ||
    'rekt-ceo';
  return fetchCompanyPosts(handle, { limit });
}

#!/usr/bin/env node
/**
 * OAuth: connect X as @rekt_ceo (tweet.write).
 *
 *   node scripts/publish/auth-x.mjs
 */
import { loadEnv } from '../lib/env.mjs';
import { runXAuthFlow } from '../lib/x-client.mjs';

loadEnv();

try {
  await runXAuthFlow();
} catch (e) {
  console.error(e.message || e);
  process.exit(1);
}

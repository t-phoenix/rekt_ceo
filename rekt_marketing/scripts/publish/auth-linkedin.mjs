#!/usr/bin/env node
/**
 * OAuth: connect LinkedIn as page admin for Rekt CEO org posting.
 *
 *   node scripts/publish/auth-linkedin.mjs
 */
import { loadEnv } from '../lib/env.mjs';
import { runLiAuthFlow } from '../lib/linkedin-client.mjs';

loadEnv();

try {
  await runLiAuthFlow();
} catch (e) {
  console.error(e.message || e);
  process.exit(1);
}

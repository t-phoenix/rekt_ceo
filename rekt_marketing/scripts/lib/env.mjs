/**
 * Load rekt_marketing/.env into process.env (non-destructive).
 */
import fs from 'fs';
import path from 'path';
import { ROOT } from './shared.mjs';

export function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return false;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!(k in process.env)) process.env[k] = v;
  }
  return true;
}

export function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

export function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

export const SECRETS_DIR = path.join(ROOT, '.secrets');

export function secretsPath(name) {
  return path.join(SECRETS_DIR, name);
}

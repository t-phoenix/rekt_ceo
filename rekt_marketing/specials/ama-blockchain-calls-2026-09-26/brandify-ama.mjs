#!/usr/bin/env node
/**
 * AMA memetic base: Brandify the "question for god" template via x402.
 * Rekt reference logos are already on the edit job. The Blockchain Calls
 * logo is uploaded and passed as an extra reference so it is placed, not redrawn.
 * Type is composed afterwards — not generated — so it does not cover the meme.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const brandifyRoot = path.resolve(here, '../../../rekt_brandify');
const memePath = path.join(
  brandifyRoot,
  'brand_assets/meme_templates/WTF/I have a question for god, why.jpg',
);
const bccPath = path.join(here, 'assets/blockchain-calls-logo.jpg');
const outPath = path.join(here, 'assets/brandified-question.png');

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!(k in process.env)) process.env[k] = v;
  }
}

loadEnv(path.join(brandifyRoot, '.env'));
delete process.env.DATABASE_URL;
process.chdir(brandifyRoot);

const client = await import(pathToFileURL(path.join(brandifyRoot, 'scripts/agentcash-client.js')).href);
const { API_CONFIG } = await import(pathToFileURL(path.join(brandifyRoot, 'config/brandify.config.js')).href);

const bccUrl = await client.uploadImageToStableStudio(bccPath);
const memeUrl = await client.uploadImageToStableStudio(memePath);
API_CONFIG.REFERENCE_LOGOS = [...(API_CONFIG.REFERENCE_LOGOS || []), bccUrl];

const prompt = [
  'Commercial edit of this two-panel meme. Keep Mario, Luigi, the forest, both poses, and the existing yellow caption text exactly as they are.',
  'Do not add new sentences, watermarks, or caption bars.',
  'Place exactly two small brand marks in dead dark background, never over faces, hats, or the yellow words.',
  'Mark A — use the gold circular REKT coin from the reference images. Pin it in the upper-right of the TOP panel, about 13% of the image width, sitting on the dark trees to the right of Luigi. Gold coin, pink and teal REKT lettering.',
  'Mark B — use the LAST reference image exactly: the cyan and magenta circular neon emblem that reads The Blockchain Calls. Pin it in the lower-left of the BOTTOM panel, about 16% of the image width, on the dark trees, clear of Mario’s face and clear of the word WHY. Do not redraw it. Match the reference emblem.',
  'Leave the center caption zone untouched.',
].join(' ');

console.log('submitted…');
const job = await client.submitEditJob(memeUrl, prompt);
console.log('job', job.jobId);
const result = await client.pollJobUntilComplete(job.pollUrl, job.jobId, ({ attempt, maxAttempts }) => {
  if (attempt === 1 || attempt % 3 === 0) console.log(`poll ${attempt}/${maxAttempts}`);
});
await client.downloadImage(result.imageUrl, outPath);
console.log(JSON.stringify({
  out: outPath,
  imageUrl: result.imageUrl,
  cost: result.cost || null,
  bccUrl,
}, null, 2));

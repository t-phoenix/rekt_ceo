#!/usr/bin/env node
/**
 * Brandify trial-oct meme characters via Brandify pipeline (AgentCash → vision + GPT Image edit).
 * Same engine the x402 Brandify server uses upstream.
 *
 *   node lanes/campaign/trial-oct/brandify-chars.mjs
 *   node lanes/campaign/trial-oct/brandify-chars.mjs --only 01-prize
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MARKETING = path.resolve(HERE, '../../..');
const BRANDIFY = path.resolve(MARKETING, '../rekt_brandify');
const MANIFEST = path.join(BRANDIFY, 'brand_assets/meme_templates/templates-manifest.json');

const JOBS = [
  {
    id: '01-prize',
    templateId: 'yes-win-love-stonks',
    target:
      'Rekt CEO ($CEO) campaign hero sticker for a $50 season-board trial. Subtle gold REKT coin / badge only in dead space. Keep Stonks face and chart composition intact. No new caption text. Brand marks ~12% width max. Poster will carry typography separately.',
  },
  {
    id: '02-crew',
    templateId: 'yes-win-love-hey-king-you-dropped-this',
    target:
      'Rekt CEO ($CEO) invite / crew hero. Subtle REKT brand on clothing or dead background only. Keep the king crown / dropped-this joke readable. No new words. Soft gold + pink brand energy. Poster typography separate.',
  },
  {
    id: '03-receipts',
    templateId: 'yes-win-love-he-is-speaking-the-language-of-the-gods',
    target:
      'Commercial Rekt CEO ($CEO) brandify. Place EXACTLY ONE small gold REKT circular badge (~12% width) in dead background — never on faces. Keep original characters, poses, and composition intact. Do NOT add captions, Impact text, watermarks, extra logos, arrows, or emoji overlays. Clean enough to be a poster hero for "receipts over speeches."',
  },
  {
    id: '04-keys',
    templateId: 'funny-not-funny-you-dropped-this',
    target:
      'Commercial Rekt CEO ($CEO) brandify for founder keys invite. Place EXACTLY ONE small gold REKT circular badge (~12% width) in dead space — never on faces. Keep the crown / you-dropped-this joke and characters. Do NOT add captions, Impact text, watermarks, extra logos, or emoji. Clean hero character for a keys poster.',
  },
];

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

function resolveTemplate(templateId) {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const item = (manifest.items || []).find((i) => i.id === templateId);
  if (!item) throw new Error(`Unknown template: ${templateId}`);
  const absolutePath = path.join(BRANDIFY, 'brand_assets/meme_templates', item.relativePath);
  if (!fs.existsSync(absolutePath)) throw new Error(`Missing file: ${absolutePath}`);
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    filename: path.basename(item.relativePath),
    relativePath: item.relativePath,
    absolutePath,
    exists: true,
  };
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download ${res.status}: ${url}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

async function brandifyOne(job, stages) {
  const dir = path.join(HERE, job.id);
  const assets = path.join(dir, 'assets');
  fs.mkdirSync(assets, { recursive: true });

  const template = resolveTemplate(job.templateId);
  const src = path.join(assets, 'sticker-src.jpg');
  const branded = path.join(assets, 'meme-branded.png');
  fs.copyFileSync(template.absolutePath, src);

  console.log(`\n→ ${job.id} · ${template.id}`);
  const brandify = await stages.brandifyTemplateFile(template, job.target);
  const meta = {
    templateId: template.id,
    sessionId: brandify.sessionId,
    engineUsed: brandify.engineUsed,
    generatedImageUrl: brandify.generatedImageUrl || null,
    originalImageUrl: brandify.originalImageUrl || null,
    at: new Date().toISOString(),
  };

  if (brandify.generatedImageUrl && brandify.engineUsed !== 'original' && !String(brandify.engineUsed).includes('fallback')) {
    await download(brandify.generatedImageUrl, branded);
    console.log(`  branded ← ${brandify.engineUsed}`);
  } else {
    // still copy source so compose doesn't fail; flag for retry
    fs.copyFileSync(src, branded);
    meta.warning = brandify.brandifyError || 'engine returned original/fallback';
    console.warn(`  WARN: ${meta.warning}`);
  }

  fs.writeFileSync(path.join(assets, 'brandify-meta.json'), JSON.stringify(meta, null, 2));
  // sticker.png is what briefs point at for character-led boards
  fs.copyFileSync(branded, path.join(dir, 'sticker.png'));
  fs.copyFileSync(branded, path.join(assets, 'sticker-branded.png'));
  return meta;
}

async function main() {
  const only = (() => {
    const i = process.argv.indexOf('--only');
    return i === -1 ? null : process.argv[i + 1];
  })();

  loadEnv(path.join(BRANDIFY, '.env'));
  loadEnv(path.join(MARKETING, '.env'));
  if (process.env.BRANDIFY_REQUIRE_PG !== '1') delete process.env.DATABASE_URL;

  const prev = process.cwd();
  process.chdir(BRANDIFY);
  const stages = await import(pathToFileURL(path.join(BRANDIFY, 'cmo/services/content-stages.js')).href);
  process.chdir(prev);

  const jobs = only ? JOBS.filter((j) => j.id === only) : JOBS;
  if (!jobs.length) throw new Error(`No jobs match --only ${only}`);

  const results = [];
  for (const job of jobs) {
    try {
      results.push({ id: job.id, ok: true, ...(await brandifyOne(job, stages)) });
    } catch (err) {
      console.error(`  FAIL ${job.id}:`, err.message);
      results.push({ id: job.id, ok: false, error: err.message });
      // halt on payment failure so we don't burn retries
      if (/insufficient|balance|settlement|402|payment/i.test(err.message)) {
        console.error('\nCHECKPOINT — AgentCash balance too low. Stopped remaining brandifies.');
        break;
      }
    }
  }

  fs.writeFileSync(path.join(HERE, 'brandify-run.json'), JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
  console.log('\nDone:', results.map((r) => `${r.id}:${r.ok ? 'ok' : 'fail'}`).join(' '));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

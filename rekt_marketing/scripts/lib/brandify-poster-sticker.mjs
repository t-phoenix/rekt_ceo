/**
 * Brandify a meme template for Lane B posters (no caption burn — poster carries copy).
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { pathToFileURL } from 'url';
import { ROOT } from './shared.mjs';
import {
  loadLocalManifest,
  pickLocalTemplate,
  resolveTemplatePath,
  rememberLocalTemplate,
} from './brandify-client.mjs';
import { readUsedTemplates } from './shared.mjs';

function resolveTemplateById(templateId) {
  const manifest = loadLocalManifest();
  const item = (manifest.items || []).find((i) => i.id === templateId);
  if (!item) throw new Error(`Unknown brandify template_id: ${templateId}`);
  return resolveTemplatePath(item);
}
import { applyHappyGlassFace } from './happy-glass-face.mjs';

const BRANDIFY_ROOT = path.resolve(ROOT, '../rekt_brandify');

function loadBrandifyEnv() {
  const envFile = path.join(BRANDIFY_ROOT, '.env');
  if (!fs.existsSync(envFile)) return;
  const envText = fs.readFileSync(envFile, 'utf8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    let v = trimmed.slice(eq + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"'))
      || (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!(k in process.env)) process.env[k] = v;
  }
}

async function importBrandifyStages() {
  const stagesPath = path.join(BRANDIFY_ROOT, 'cmo/services/content-stages.js');
  if (!fs.existsSync(stagesPath)) {
    throw new Error(`Cannot find Brandify stages at ${stagesPath}`);
  }
  loadBrandifyEnv();
  // Marketing sticker prep doesn't need session persistence — a dead DATABASE_URL
  // (bad DNS) would abort Brandify after a successful vision/upload.
  if (process.env.BRANDIFY_REQUIRE_PG !== '1') {
    delete process.env.DATABASE_URL;
  }
  const prev = process.cwd();
  try {
    process.chdir(BRANDIFY_ROOT);
    return await import(pathToFileURL(stagesPath).href);
  } finally {
    process.chdir(prev);
  }
}

async function downloadUrl(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

/** When x402 balance is low — subtle badge + grade, not a raw template dump. */
function localLiteBrandify(srcAbs, destAbs, packageDir) {
  const badgeRel = path.join(packageDir, 'assets/rekt-badge-220.png');
  const badge = fs.existsSync(badgeRel) ? badgeRel : path.join(ROOT, 'brand/canon/marks/rekt_badge.png');
  if (!fs.existsSync(badge)) {
    fs.copyFileSync(srcAbs, destAbs);
    return { engine: 'source-copy', note: 'no badge for lite brandify' };
  }
  const run = spawnSync(
    'magick',
    [
      srcAbs,
      '-modulate',
      '100,108,102',
      '-fill',
      'rgba(232,48,122,0.06)',
      '-colorize',
      '8',
      '(',
      badge,
      '-resize',
      '14%',
      '-alpha',
      'on',
      '-channel',
      'A',
      '-evaluate',
      'multiply',
      '0.72',
      '+channel',
      ')',
      '-gravity',
      'SouthEast',
      '-geometry',
      '+10+10',
      '-compose',
      'over',
      '-composite',
      destAbs,
    ],
    { encoding: 'utf8' },
  );
  if (run.status !== 0) {
    fs.copyFileSync(srcAbs, destAbs);
    return { engine: 'source-copy', note: run.stderr?.slice(0, 200) || 'magick failed' };
  }
  return { engine: 'local-lite-brandify', note: 'subtle badge + grade (re-run Brandify when Base topped up)' };
}

/**
 * @param {object} posterBrief - poster-brief.json contents
 * @param {string} packageDir - absolute path to day package
 * @param {{ dryRun?: boolean, skipBrandify?: boolean }} [opts]
 */
export async function preparePosterSticker(posterBrief, packageDir, opts = {}) {
  const assets = posterBrief.assets || {};
  const brandifySpec = posterBrief.brandify || {};
  const dryRun = opts.dryRun || opts.skipBrandify;

  let template;
  if (brandifySpec.template_id) {
    template = resolveTemplateById(brandifySpec.template_id);
  } else {
    const used = readUsedTemplates();
    template = resolveTemplatePath(
      pickLocalTemplate({
        category: brandifySpec.category,
        keywords: brandifySpec.keywords || [],
        excludeIds: used.ids,
      }),
    );
  }

  if (!template.exists) {
    throw new Error(`Template missing: ${template.absolutePath}`);
  }

  const srcRel = assets.sticker_source_rel || `assets/sticker-src.jpg`;
  const srcAbs = path.join(packageDir, srcRel);
  fs.mkdirSync(path.dirname(srcAbs), { recursive: true });
  if (!fs.existsSync(srcAbs)) {
    fs.copyFileSync(template.absolutePath, srcAbs);
  }

  const brandedAbs = path.join(packageDir, assets.sticker_branded_rel || 'assets/sticker-branded.png');
  const outAbs = path.join(packageDir, assets.sticker || 'assets/sticker.png');

  const result = {
    template: {
      id: template.id,
      name: template.name,
      category: template.category,
      relativePath: template.relativePath,
    },
    paths: {
      source: srcAbs,
      branded: brandedAbs,
      final: outAbs,
    },
    brandify: null,
    happy_glass: null,
  };

  let baseForGlass = srcAbs;

  if (dryRun) {
    result.brandify = { skipped: true, reason: dryRun === true ? 'dry-run' : 'skipBrandify' };
    fs.copyFileSync(srcAbs, brandedAbs);
    baseForGlass = brandedAbs;
  } else {
    const target =
      brandifySpec.visual_target
      || `Rekt CEO ($CEO) poster sticker — ${posterBrief.headline || posterBrief.concept_id}. Subtle logo only; keep face and meme readable.`;
    try {
      const stages = await importBrandifyStages();
      const brandify = await stages.brandifyTemplateFile(
        {
          id: template.id,
          name: template.name,
          category: template.category,
          filename: template.filename,
          absolutePath: template.absolutePath,
          exists: true,
        },
        target,
      );
      result.brandify = {
        sessionId: brandify.sessionId,
        generatedImageUrl: brandify.generatedImageUrl,
        engineUsed: brandify.engineUsed,
        originalImageUrl: brandify.originalImageUrl,
      };

      if (brandify.generatedImageUrl && brandify.engineUsed !== 'original') {
        await downloadUrl(brandify.generatedImageUrl, brandedAbs);
        baseForGlass = brandedAbs;
      } else {
        const lite = localLiteBrandify(srcAbs, brandedAbs, packageDir);
        result.brandify.fallback = lite;
        baseForGlass = brandedAbs;
      }
      rememberLocalTemplate(posterBrief.day, template.id);
    } catch (err) {
      const lite = localLiteBrandify(srcAbs, brandedAbs, packageDir);
      result.brandify = {
        error: err.message,
        fallback: lite,
      };
      baseForGlass = brandedAbs;
      rememberLocalTemplate(posterBrief.day, template.id);
    }
  }

  const glassAnchor = posterBrief.assets?.glass_anchor || brandifySpec.glass_anchor;
  if (posterBrief.assets?.happy_glass_on_face !== false && glassAnchor !== false) {
    const anchor = typeof glassAnchor === 'object' ? glassAnchor : {};
    result.happy_glass = applyHappyGlassFace({
      inputPath: baseForGlass,
      outputPath: outAbs,
      anchor,
    });
  } else {
    fs.copyFileSync(baseForGlass, outAbs);
  }

  return result;
}

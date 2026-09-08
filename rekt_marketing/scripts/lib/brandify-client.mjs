/**
 * Local template picker + Brandify generation via rekt_brandify CMO stages (AgentCash).
 * "Make a meme" = pick template → brandify → burn captions onto the image.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { ROOT, readUsedTemplates, writeUsedTemplates, padDay, dayDir, ensureDir } from './shared.mjs';
import { burnCaptionsOntoMeme, editorialCaptionsFromBrief } from './meme-caption-overlay.mjs';

const BRANDIFY_ROOT = path.resolve(ROOT, '../rekt_brandify');
const MANIFEST = path.join(BRANDIFY_ROOT, 'brand_assets/meme_templates/templates-manifest.json');

export function loadLocalManifest() {
  if (!fs.existsSync(MANIFEST)) {
    throw new Error(`Template manifest missing: ${MANIFEST}. Run sync:templates in rekt_brandify.`);
  }
  return JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
}

export function pickLocalTemplate({ category, keywords = [], excludeIds = [] }) {
  const manifest = loadLocalManifest();
  const exclude = new Set(excludeIds);
  let items = (manifest.items || []).filter((i) => !exclude.has(i.id));
  if (category) {
    const c = String(category).toLowerCase();
    const inCat = items.filter((i) => String(i.category).toLowerCase() === c);
    if (inCat.length) items = inCat;
  }
  const kws = keywords.map((k) => String(k).toLowerCase()).filter(Boolean);
  if (kws.length) {
    const scored = items.map((i) => {
      const hay = `${i.id} ${i.name} ${i.category}`.toLowerCase();
      const score = kws.reduce((s, k) => s + (hay.includes(k) ? 1 : 0), 0);
      return { i, score };
    });
    scored.sort((a, b) => b.score - a.score || Math.random() - 0.5);
    if (scored[0]?.score > 0) return scored[0].i;
  }
  if (!items.length) {
    items = manifest.items || [];
  }
  return items[Math.floor(Math.random() * items.length)];
}

export function resolveTemplatePath(item) {
  const abs = path.join(BRANDIFY_ROOT, 'brand_assets/meme_templates', item.relativePath);
  return { ...item, absolutePath: abs, exists: fs.existsSync(abs) };
}

export function rememberLocalTemplate(day, templateId) {
  const data = readUsedTemplates();
  data.ids = Array.isArray(data.ids) ? data.ids : [];
  data.byDay = data.byDay || {};
  if (!data.ids.includes(templateId)) data.ids.push(templateId);
  data.byDay[`day-${padDay(day)}`] = templateId;
  if (data.ids.length > 200) data.ids = data.ids.slice(-200);
  writeUsedTemplates(data);
  return data;
}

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
  const prev = process.cwd();
  try {
    process.chdir(BRANDIFY_ROOT);
    return await import(pathToFileURL(stagesPath).href);
  } finally {
    process.chdir(prev);
  }
}

function resolveCaptionTexts(brief, caption) {
  const top = String(caption?.top_text || '').trim();
  const bottom = String(caption?.bottom_text || '').trim();
  if (top || bottom) {
    return {
      top_text: top,
      bottom_text: bottom,
      source: caption?.source || 'brandify_captions',
    };
  }
  return editorialCaptionsFromBrief(brief);
}

/**
 * Live: pick template → brandify → captions → burn onto final meme PNG.
 */
export async function generateCreativeFromBrief(brief, { dryRun = false } = {}) {
  const used = readUsedTemplates();
  const excludeIds = used.ids || [];
  const picked = pickLocalTemplate({
    category: brief.template_category,
    keywords: brief.template_keywords || [],
    excludeIds,
  });
  const template = resolveTemplatePath(picked);
  if (!template.exists) {
    throw new Error(`Template file missing on disk: ${template.absolutePath}`);
  }

  const outDir = dayDir(brief.day, brief.week || 'week-01');
  ensureDir(outDir);
  const finalPath = path.join(outDir, 'meme.png');
  const brandedPath = path.join(outDir, 'branded.png');

  const result = {
    template: {
      id: template.id,
      name: template.name,
      category: template.category,
      filename: template.filename,
      relativePath: template.relativePath,
    },
    dryRun,
    brandify: null,
    caption: null,
    meme: null,
  };

  if (dryRun) {
    const cap = editorialCaptionsFromBrief(brief);
    result.brandify = {
      generatedImageUrl: null,
      note: 'dry-run — skipped AgentCash brandify',
    };
    result.caption = { ...cap, note: 'dry-run placeholder caption' };
    await burnCaptionsOntoMeme({
      imagePath: template.absolutePath,
      topText: cap.top_text,
      bottomText: cap.bottom_text,
      outPath: finalPath,
    });
    result.meme = {
      path: path.relative(ROOT, finalPath),
      absolutePath: finalPath,
      captionsBurned: true,
      note: 'dry-run: captions on unbranded template',
    };
    return result;
  }

  const stages = await importBrandifyStages();
  const visual = brief.visual_concept || brief.idea?.title || brief.hook;
  const brandify = await stages.brandifyTemplateFile(
    {
      id: template.id,
      name: template.name,
      category: template.category,
      filename: template.filename,
      absolutePath: template.absolutePath,
      exists: true,
    },
    `Rekt CEO meme for: ${visual}`,
  );

  let caption = { top_text: '', bottom_text: '' };
  try {
    caption = await stages.captionBrandedImage({
      imageUrl: brandify.generatedImageUrl,
      context: [
        brief.caption_context || brief.hook || '',
        `Brand: Rekt CEO / $CEO. Theme: ${brief.theme || brief.vertical || ''}.`,
        'Write classic meme TOP and BOTTOM text. Savage CT. Short. No URLs.',
      ].filter(Boolean).join('\n'),
      intensity: brief.intensity || 'savage',
      audience: brief.audience || 'ct',
      templateId: template.id,
      category: template.category,
    });
  } catch (err) {
    caption = { top_text: '', bottom_text: '', error: err.message };
  }

  const resolved = resolveCaptionTexts(brief, caption);
  caption = { ...caption, ...resolved };

  if (brandify.generatedImageUrl) {
    const res = await fetch(brandify.generatedImageUrl);
    if (res.ok) {
      fs.writeFileSync(brandedPath, Buffer.from(await res.arrayBuffer()));
    }
  }

  await burnCaptionsOntoMeme({
    imagePath: fs.existsSync(brandedPath) ? brandedPath : null,
    imageUrl: fs.existsSync(brandedPath) ? null : brandify.generatedImageUrl,
    topText: resolved.top_text,
    bottomText: resolved.bottom_text,
    outPath: finalPath,
  });

  rememberLocalTemplate(brief.day, template.id);

  result.brandify = {
    sessionId: brandify.sessionId,
    generatedImageUrl: brandify.generatedImageUrl,
    engineUsed: brandify.engineUsed,
    originalImageUrl: brandify.originalImageUrl,
    localBrandedPath: fs.existsSync(brandedPath) ? path.relative(ROOT, brandedPath) : null,
  };
  result.caption = caption;
  result.meme = {
    path: path.relative(ROOT, finalPath),
    absolutePath: finalPath,
    captionsBurned: true,
    top_text: resolved.top_text,
    bottom_text: resolved.bottom_text,
  };
  return result;
}

export function brandifyApiBase() {
  return (process.env.BRANDIFY_API_URL || 'https://rekt-ceo-brandification.onrender.com').replace(/\/$/, '');
}

export async function checkBrandifyHealth() {
  const base = brandifyApiBase();
  try {
    const res = await fetch(`${base}/health`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return { online: false, base, error: `HTTP ${res.status}` };
    const data = await res.json();
    return { online: true, base, data };
  } catch (err) {
    return { online: false, base, error: err.message };
  }
}

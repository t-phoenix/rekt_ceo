#!/usr/bin/env node
/**
 * Merge calendar day + trend/news inject + override → packages/{week}/day-NN/brief.json
 * Does NOT spend AgentCash.
 *
 * Usage:
 *   node scripts/inject-trend.mjs --day 4
 *   node scripts/inject-trend.mjs --day 1 --week week-01
 */
import fs from 'fs';
import path from 'path';
import {
  ROOT,
  padDay,
  calendarPath,
  dayDir,
  extractDayYaml,
  extractPrimaryPost,
  extractHookPrimary,
  extractSection,
  loadBestInject,
  loadOverride,
  applyPlaceholders,
  PRODUCT_CTAS,
  writeJson,
  ensureDir,
} from './lib/shared.mjs';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}

function formatCta(templateId, label, url) {
  const patterns = {
    direct: `${label} → ${url}`,
    soft_scroll: `Still scrolling? ${label} → ${url}`,
    challenge: `Prove it — ${label} → ${url}`,
    ugc_make: `Make yours → ${url}`,
    tribe: `Join the rekt ones — ${label}: ${url}`,
    fomo: `Don't get left holding the bag. ${label} → ${url}`,
    mission: `Complete the mission — ${label} → ${url}`,
    quote_energy: `Quote this with your take, then ${label} → ${url}`,
  };
  return patterns[templateId] || patterns.direct;
}

const day = Number(arg('day', '1'));
const week = arg('week', 'week-01');

if (!Number.isInteger(day) || day < 1 || day > 31) {
  console.error('Usage: node scripts/inject-trend.mjs --day N [--week week-01]');
  process.exit(1);
}

const calFile = calendarPath(day, week);
if (!fs.existsSync(calFile)) {
  console.error(`Missing calendar file: ${calFile}`);
  process.exit(1);
}

const raw = fs.readFileSync(calFile, 'utf8');
const meta = extractDayYaml(raw);
const inject = loadBestInject(day, week);
const override = loadOverride(day);

let hook = extractHookPrimary(raw);
let body = extractPrimaryPost(raw);
let visual = extractSection(raw, 'Visual concept');
let captionContext = extractSection(raw, 'Caption context (for Brandify captions API)')
  || extractSection(raw, 'Caption context');
let discord = extractSection(raw, 'Discord / TG cutdown');
let altReply = extractSection(raw, 'Alt reply (optional)')
  || extractSection(raw, 'Alt reply');

if (inject) {
  hook = applyPlaceholders(hook, inject);
  body = applyPlaceholders(body, inject);
  captionContext = applyPlaceholders(captionContext, inject);
  discord = applyPlaceholders(discord, inject);
  if (inject.meta.emotion_category) {
    meta.template_category = inject.meta.emotion_category;
  }
  if (inject.meta.meme_angle) {
    visual = `${inject.meta.meme_angle}\n\n${visual}`.trim();
  }
  if (inject.meta.force_product_hint) {
    meta.product_hint = inject.meta.force_product_hint;
  }
}

let productHint = meta.product_hint || 'memes';
let ctaLabel = meta.cta_label || PRODUCT_CTAS[productHint]?.label || 'Make yours';
let ctaUrl = meta.cta_url || PRODUCT_CTAS[productHint]?.url || 'https://www.rektceo.club/memes';
let ctaTemplateId = meta.cta_template_id || 'direct';
let templateCategory = meta.template_category || 'Angry - Wicked';
let templateKeywords = meta.template_keywords || ['rekt'];
let intensity = meta.intensity || 'savage';
let audience = meta.audience || 'ct';
let skipGenerate = false;

if (override) {
  const o = override.meta;
  if (o.hook) hook = o.hook;
  if (o.body) body = o.body;
  else if (override.body) body = override.body;
  if (o.cta_label) ctaLabel = o.cta_label;
  if (o.cta_url) ctaUrl = o.cta_url;
  if (o.cta_template_id) ctaTemplateId = o.cta_template_id;
  if (o.template_category) templateCategory = o.template_category;
  if (o.template_keywords) templateKeywords = o.template_keywords;
  if (o.intensity) intensity = o.intensity;
  if (o.audience) audience = o.audience;
  if (o.product_hint) productHint = o.product_hint;
  if (o.visual_concept) visual = o.visual_concept;
  if (o.skip_generate) skipGenerate = Boolean(o.skip_generate);
}

// Ensure CTA line present in body once
const ctaLine = formatCta(ctaTemplateId, ctaLabel, ctaUrl);
if (body && !body.includes(ctaUrl)) {
  body = `${body.trim()}\n\n${ctaLine}`;
}

const brief = {
  day,
  week,
  theme: meta.theme || null,
  vertical: meta.vertical || null,
  product_hint: productHint,
  format: meta.format || null,
  intensity,
  audience,
  template_category: templateCategory,
  template_keywords: Array.isArray(templateKeywords) ? templateKeywords : [String(templateKeywords)],
  hook,
  body,
  alt_reply: altReply,
  discord_tg: discord,
  visual_concept: visual,
  caption_context: captionContext || hook || body?.slice(0, 200),
  cta: {
    template_id: ctaTemplateId,
    label: ctaLabel,
    url: ctaUrl,
    line: ctaLine,
  },
  inject: inject
    ? {
        kind: inject.kind,
        path: path.relative(ROOT, inject.path),
        headline: inject.meta.headline || null,
        why_it_matters: inject.meta.why_it_matters || null,
        meme_angle: inject.meta.meme_angle || null,
        emotion_category: inject.meta.emotion_category || null,
      }
    : null,
  override: override ? path.relative(ROOT, override.path) : null,
  skip_generate: skipGenerate,
  idea: {
    title: hook || meta.theme || `Day ${day}`,
    suggested_day: day,
    angle: captionContext || hook,
    cta: ctaUrl,
  },
  generated_at: new Date().toISOString(),
};

const outDir = dayDir(day, week);
ensureDir(outDir);
const outFile = path.join(outDir, 'brief.json');
writeJson(outFile, brief);

console.log(`Wrote ${path.relative(ROOT, outFile)}`);
if (inject) console.log(`Inject: ${inject.kind} ← ${path.relative(ROOT, inject.path)}`);
if (override) console.log(`Override: ${path.relative(ROOT, override.path)}`);
if (!inject && meta.inject) console.log('Warning: day expects inject but none found — fallback copy used.');

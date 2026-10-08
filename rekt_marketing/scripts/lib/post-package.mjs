/**
 * Parse package day POST.md into publishable text + media path.
 */
import fs from 'fs';
import path from 'path';
import { ROOT, dayDir, extractSection, padDay } from './shared.mjs';

const MEDIA_NAMES = [
  'memetic-poster.png',
  'poster.png',
  'meme.png',
];

export function loadPostPackage(day, week) {
  const dir = dayDir(day, week);
  const postPath = path.join(dir, 'POST.md');
  if (!fs.existsSync(postPath)) {
    throw new Error(`Missing POST.md at ${path.relative(ROOT, postPath)}`);
  }
  const raw = fs.readFileSync(postPath, 'utf8');
  return {
    week,
    day: Number(day),
    dayKey: padDay(day),
    dir,
    postPath,
    raw,
    x: extractXPayload(raw, dir),
    linkedin: extractLinkedinPayload(raw, dir),
  };
}

function stripMarkdownDecor(text) {
  return String(text || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .trim();
}

function findAttachPath(section, dir) {
  const m =
    section.match(/\*\*Attach:?\*\*\s*`([^`]+)`/i) ||
    section.match(/Attach:?\s*`([^`]+)`/i) ||
    section.match(/Image:\s*`([^`]+)`/i);
  if (m) {
    const rel = m[1].trim();
    const abs = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
    if (fs.existsSync(abs)) return abs;
    const local = path.join(dir, path.basename(rel));
    if (fs.existsSync(local)) return local;
  }
  for (const name of MEDIA_NAMES) {
    const p = path.join(dir, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function extractXPayload(raw, dir) {
  const section =
    extractSection(raw, 'X (primary)') ||
    extractSection(raw, 'Primary post (X)') ||
    extractSection(raw, 'X') ||
    '';
  if (!section) {
    return { text: '', mediaPath: null, reply: null };
  }
  // Drop subsections (Optional reply, etc.) from main body
  const main = section.split(/\n###\s+/)[0];
  const lines = main.split('\n');
  const bodyLines = [];
  for (const line of lines) {
    if (/^\*\*Attach/i.test(line.trim())) continue;
    if (/^Attach:/i.test(line.trim())) continue;
    if (/^Image:/i.test(line.trim())) continue;
    if (/^_\(Optional/i.test(line.trim())) continue;
    bodyLines.push(line);
  }
  let text = stripMarkdownDecor(bodyLines.join('\n').trim());
  // Soften bold leftover artifacts already handled
  const replySection =
    extractSection(raw, 'Optional reply') ||
    (() => {
      const m = section.match(/###\s+Optional reply\n([\s\S]*?)(?=\n## |\n### |$)/i);
      return m ? m[1].trim() : '';
    })();
  const mediaPath = findAttachPath(section, dir);
  return {
    text,
    mediaPath,
    reply: replySection ? stripMarkdownDecor(replySection) : null,
  };
}

function extractLinkedinPayload(raw, dir) {
  // Prefer Discord/TG block (usually cleaner for LI) then fall back to X primary
  const discord =
    extractSection(raw, 'Discord / TG') ||
    extractSection(raw, 'Discord/TG') ||
    '';
  const x = extractXPayload(raw, dir);
  let text = stripMarkdownDecor(discord);
  if (!text) text = x.text;
  text = text
    .split('\n')
    .filter((line) => {
      const t = line.trim();
      if (!t) return true;
      if (/^Image:/i.test(t)) return false;
      if (/^\*\*Attach/i.test(t)) return false;
      return true;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return {
    text,
    mediaPath: x.mediaPath,
  };
}

export function previewPackage(pkg, channel = 'x') {
  const payload = channel === 'linkedin' ? pkg.linkedin : pkg.x;
  return {
    week: pkg.week,
    day: pkg.day,
    channel,
    text: payload.text,
    charCount: payload.text.length,
    mediaPath: payload.mediaPath,
    mediaRelative: payload.mediaPath
      ? path.relative(ROOT, payload.mediaPath)
      : null,
    reply: channel === 'x' ? pkg.x.reply : null,
  };
}

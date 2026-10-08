/**
 * Shared helpers for rekt_marketing scripts.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '../..');

export function padDay(n) {
  return String(n).padStart(2, '0');
}

/** Lane packs that aren't under packages/{week}/day-NN */
const LANE_DAY_DIRS = {
  'trial-oct': {
    1: 'lanes/campaign/trial-oct/01-prize',
    2: 'lanes/campaign/trial-oct/02-crew',
    3: 'lanes/campaign/trial-oct/03-receipts',
    4: 'lanes/campaign/trial-oct/04-keys',
  },
};

/**
 * Package output dir.
 * Culture:   packages/week-01/day-NN
 * Campaign:  packages/campaign-week-01/day-NN
 * Trial:     lanes/campaign/trial-oct/0N-slug (via LANE_DAY_DIRS)
 */
export function dayDir(day, week = 'week-01') {
  const w = week || 'week-01';
  const laneRel = LANE_DAY_DIRS[w]?.[Number(day)];
  if (laneRel) return path.join(ROOT, laneRel);
  return path.join(ROOT, 'packages', w, `day-${padDay(day)}`);
}

export function calendarPath(day, week = 'week-01') {
  return path.join(ROOT, 'calendar', week, `day-${padDay(day)}.md`);
}

export function overridePath(day) {
  return path.join(ROOT, 'overrides', `day-${padDay(day)}.md`);
}

export function usedTemplatesPath() {
  return path.join(ROOT, 'packages', 'used-templates.json');
}

export function readUsedTemplates() {
  const p = usedTemplatesPath();
  if (!fs.existsSync(p)) return { ids: [], byDay: {} };
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function writeUsedTemplates(data) {
  const p = usedTemplatesPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

/** Parse leading --- yaml --- block loosely (key: value, multiline |). */
export function parseFrontmatter(raw) {
  const text = String(raw || '');
  if (!text.startsWith('---')) {
    return { meta: {}, body: text.trim() };
  }
  const end = text.indexOf('\n---', 3);
  if (end === -1) return { meta: {}, body: text.trim() };
  const yaml = text.slice(3, end).trim();
  const body = text.slice(end + 4).replace(/^\n/, '').trim();
  const meta = {};
  let currentKey = null;
  let multiline = false;
  let multiBuf = [];
  for (const line of yaml.split('\n')) {
    if (multiline) {
      if (/^\S/.test(line) && line.includes(':')) {
        meta[currentKey] = multiBuf.join('\n').replace(/^\n/, '');
        multiline = false;
        multiBuf = [];
      } else {
        multiBuf.push(line.replace(/^\s{2}/, ''));
        continue;
      }
    }
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, val] = m;
    if (val === '|' || val === '>') {
      currentKey = key;
      multiline = true;
      multiBuf = [];
      continue;
    }
    let v = val.trim();
    if (v === 'null' || v === '~' || v === '') meta[key] = null;
    else if (v === 'true') meta[key] = true;
    else if (v === 'false') meta[key] = false;
    else if (/^-?\d+$/.test(v)) meta[key] = Number(v);
    else if (v.startsWith('[') && v.endsWith(']')) {
      meta[key] = v
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      meta[key] = v.replace(/^["']|["']$/g, '');
    }
  }
  if (multiline && currentKey) {
    meta[currentKey] = multiBuf.join('\n');
  }
  return { meta, body };
}

/** Extract ```yaml block from day calendar markdown. */
export function extractDayYaml(md) {
  const m = md.match(/```yaml\n([\s\S]*?)```/);
  if (!m) return {};
  const { meta } = parseFrontmatter(`---\n${m[1]}\n---\n`);
  return meta;
}

export function extractSection(md, heading) {
  // Escape regex special chars so headings like "Alt reply (optional)" work
  const esc = String(heading).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`## ${esc}\\n([\\s\\S]*?)(?=\\n## |$)`, 'i');
  const m = md.match(re);
  return m ? m[1].trim() : '';
}

export function extractPrimaryPost(md) {
  const section = extractSection(md, 'Primary post (X)')
    || extractSection(md, 'Primary post (X) — thread')
    || extractSection(md, 'Primary post (X) — carousel / thread')
    || extractSection(md, 'Primary post (X) — template');
  return section.replace(/<!--[\s\S]*?-->/g, '').trim();
}

export function extractHookPrimary(md) {
  const section = extractSection(md, 'Hook options');
  // Markdown uses **A (primary):** with colon inside bold
  const a = section.match(/\*\*A[^*]*:\*\*\s*(.+)/i)
    || section.match(/\*\*A[^*]*\*\*:\s*(.+)/i);
  return a ? a[1].trim() : '';
}

export function listInboxFiles(subdir) {
  const dir = path.join(ROOT, 'inbox', subdir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => path.join(dir, f))
    .sort()
    .reverse();
}

export function loadBestInject(day, week = 'week-01') {
  const candidates = [
    ...listInboxFiles('trends').map((p) => ({ p, kind: 'trend' })),
    ...listInboxFiles('news').map((p) => ({ p, kind: 'news' })),
  ];
  for (const { p, kind } of candidates) {
    const raw = fs.readFileSync(p, 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const target = meta.target_day != null ? Number(meta.target_day) : 4;
    const w = meta.week || 'week-01';
    if (target === Number(day) && w === week) {
      return { kind, path: p, meta, body };
    }
  }
  return null;
}

export function loadOverride(day) {
  const p = overridePath(day);
  if (!fs.existsSync(p)) return null;
  const raw = fs.readFileSync(p, 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  return { path: p, meta, body };
}

export function applyPlaceholders(text, inject) {
  if (!text) return text;
  const map = {
    '{{TREND}}': inject?.meta?.headline || 'When the timeline melts',
    '{{NEWS_FACT}}': inject?.meta?.headline || '',
    '{{WHY}}': inject?.meta?.why_it_matters || 'Most accounts copy the headline. Extract one rule instead.',
    '{{MEME_ANGLE}}': inject?.meta?.meme_angle || 'Same movie, new title card.',
  };
  let out = text;
  for (const [k, v] of Object.entries(map)) {
    out = out.split(k).join(v);
  }
  return out;
}

export const PRODUCT_CTAS = {
  'token-ceo': { label: 'Get on the rails', url: 'https://www.rektceo.club/buy-ceo' },
  memes: { label: 'Make yours', url: 'https://www.rektceo.club/memes' },
  pfp: { label: 'Claim the face', url: 'https://www.rektceo.club/pfp' },
  'launch-hub': { label: 'Show up', url: 'https://www.rektceo.club/launch' },
  'liquidity-lp': { label: 'See the blueprint', url: 'https://www.rektceo.club/blueprint' },
  'clubhouse-dao': { label: 'Shape the table', url: 'https://www.rektceo.club/blueprint' },
};

export function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

export function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

/**
 * Publish ledger — tracks what shipped on X / LinkedIn per package day.
 */
import fs from 'fs';
import path from 'path';
import { ROOT, padDay, ensureDir, writeJson, dayDir } from './shared.mjs';

export const CHANNELS = ['x', 'linkedin'];
export const STATUSES = ['ready', 'pending', 'posted', 'skipped', 'failed'];

export function publishLogPath() {
  return path.join(ROOT, 'packages', 'publish-log.json');
}

export function emptyLedger() {
  return {
    version: 1,
    updatedAt: null,
    tracks: {},
  };
}

export function readLedger() {
  const p = publishLogPath();
  if (!fs.existsSync(p)) return emptyLedger();
  try {
    return { ...emptyLedger(), ...JSON.parse(fs.readFileSync(p, 'utf8')) };
  } catch {
    return emptyLedger();
  }
}

export function writeLedger(ledger) {
  ledger.updatedAt = new Date().toISOString();
  writeJson(publishLogPath(), ledger);
  return ledger;
}

function ensureDay(ledger, week, day) {
  const d = padDay(day);
  if (!ledger.tracks[week]) ledger.tracks[week] = { days: {} };
  if (!ledger.tracks[week].days[d]) {
    ledger.tracks[week].days[d] = {
      x: { status: 'pending' },
      linkedin: { status: 'pending' },
    };
  }
  return { dayKey: d, entry: ledger.tracks[week].days[d] };
}

export function getChannelStatus(week, day, channel) {
  const ledger = readLedger();
  const d = padDay(day);
  return ledger.tracks[week]?.days?.[d]?.[channel] || { status: 'pending' };
}

export function setChannelStatus(week, day, channel, patch) {
  const ledger = readLedger();
  const { entry } = ensureDay(ledger, week, day);
  if (!CHANNELS.includes(channel)) throw new Error(`Unknown channel: ${channel}`);
  entry[channel] = {
    ...(entry[channel] || { status: 'pending' }),
    ...patch,
  };
  writeLedger(ledger);
  return entry[channel];
}

/** Discover day folders that have POST.md under packages/<week>/ */
export function listPackageDays(week) {
  const dir = path.join(ROOT, 'packages', week);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((n) => /^day-\d+$/.test(n))
    .map((n) => Number(n.replace('day-', '')))
    .filter((n) => fs.existsSync(path.join(dir, `day-${padDay(n)}`, 'POST.md')))
    .sort((a, b) => a - b);
}

export function listTracks() {
  const packagesRoot = path.join(ROOT, 'packages');
  if (!fs.existsSync(packagesRoot)) return [];
  return fs
    .readdirSync(packagesRoot)
    .filter((n) => {
      const p = path.join(packagesRoot, n);
      return fs.statSync(p).isDirectory() && (n.startsWith('week-') || n.startsWith('campaign-week-'));
    })
    .sort();
}

/**
 * Next day that is not posted on the given channel (or either if channel null).
 * Prefers package days with POST.md.
 */
export function nextUnpublished(week, channel = 'x') {
  const days = listPackageDays(week);
  const ledger = readLedger();
  for (const day of days) {
    const d = padDay(day);
    const entry = ledger.tracks[week]?.days?.[d];
    const st = entry?.[channel]?.status || 'pending';
    if (st !== 'posted' && st !== 'skipped') {
      return { week, day, dayKey: d, status: st, dir: dayDir(day, week) };
    }
  }
  return null;
}

export function summarizeTrack(week) {
  const days = listPackageDays(week);
  const ledger = readLedger();
  const rows = [];
  let xPosted = 0;
  let liPosted = 0;
  let xDone = 0;
  let liDone = 0;
  for (const day of days) {
    const d = padDay(day);
    const entry = ledger.tracks[week]?.days?.[d] || {
      x: { status: 'pending' },
      linkedin: { status: 'pending' },
    };
    const x = entry.x?.status || 'pending';
    const linkedin = entry.linkedin?.status || 'pending';
    if (x === 'posted') xPosted += 1;
    if (linkedin === 'posted') liPosted += 1;
    if (x === 'posted' || x === 'skipped') xDone += 1;
    if (linkedin === 'posted' || linkedin === 'skipped') liDone += 1;
    rows.push({
      day,
      dayKey: d,
      x,
      linkedin,
      xUrl: entry.x?.url || null,
      linkedinUrl: entry.linkedin?.url || null,
      hasPostMd: true,
    });
  }
  return {
    week,
    totalReady: days.length,
    xPosted,
    linkedinPosted: liPosted,
    xRemaining: days.length - xDone,
    linkedinRemaining: days.length - liDone,
    nextX: nextUnpublished(week, 'x'),
    nextLinkedin: nextUnpublished(week, 'linkedin'),
    rows,
  };
}

/**
 * Apply happy glasses on character eyes (face-aligned), not as corner decoration.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { ROOT } from './shared.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PY = path.join(__dirname, 'happy_glass_overlay.py');

const DEFAULT_GLASS = path.resolve(
  ROOT,
  '../rekt_brandify/brand_assets/rekt_stickers/happy_glass.png',
);
const FALLBACK_GLASS = path.resolve(ROOT, 'brand/canon/marks/happy_glass.png');

export function resolveHappyGlassAsset() {
  if (fs.existsSync(DEFAULT_GLASS)) return DEFAULT_GLASS;
  if (fs.existsSync(FALLBACK_GLASS)) return FALLBACK_GLASS;
  throw new Error('Missing happy_glass asset (brandify or brand/canon)');
}

/**
 * @param {object} opts
 * @param {string} opts.inputPath - brandified or raw sticker
 * @param {string} opts.outputPath
 * @param {{ cx?: number, cy?: number, w?: number, opacity?: number, tilt?: number }} [opts.anchor]
 */
export function applyHappyGlassFace(opts) {
  const {
    inputPath,
    outputPath,
    anchor = {},
  } = opts;
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Sticker input missing: ${inputPath}`);
  }
  const glass = resolveHappyGlassAsset();
  const cx = anchor.cx ?? 0.5;
  const cy = anchor.cy ?? 0.32;
  const w = anchor.w ?? 0.38;
  const opacity = anchor.opacity ?? 0.88;
  const tilt = anchor.tilt ?? 0;

  const anchorStr = `${cx},${cy},${w}`;
  const run = spawnSync(
    process.platform === 'win32' ? 'python' : 'python3',
    [
      PY,
      '--base',
      inputPath,
      '--glass',
      glass,
      '--out',
      outputPath,
      '--anchor',
      anchorStr,
      '--opacity',
      String(opacity),
      '--tilt',
      String(tilt),
    ],
    { encoding: 'utf8' },
  );
  if (run.status !== 0) {
    throw new Error(
      `happy_glass_overlay failed: ${run.stderr || run.stdout || run.status}`,
    );
  }
  return { outputPath, anchor: { cx, cy, w, opacity, tilt }, glassPath: glass };
}

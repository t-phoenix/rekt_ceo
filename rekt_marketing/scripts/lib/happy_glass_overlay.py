#!/usr/bin/env python3
"""Blend Rekt happy glasses onto meme faces (normalized anchor, subtle composite)."""
from __future__ import annotations

import argparse
import sys

from PIL import Image, ImageChops, ImageEnhance, ImageFilter


def parse_anchor(s: str) -> tuple[float, float, float]:
    parts = [float(x.strip()) for x in s.split(",")]
    if len(parts) != 3:
        raise ValueError("anchor must be cx,cy,w (normalized 0-1)")
    cx, cy, w = parts
    return max(0.0, min(1.0, cx)), max(0.0, min(1.0, cy)), max(0.05, min(0.95, w))


def composite_glasses(
    base_path: str,
    glass_path: str,
    out_path: str,
    anchor: tuple[float, float, float],
    opacity: float = 0.88,
    tilt_deg: float = 0.0,
) -> None:
    base = Image.open(base_path).convert("RGBA")
    glass = Image.open(glass_path).convert("RGBA")

    bw, bh = base.size
    cx, cy, nw = anchor
    target_w = int(bw * nw)
    ratio = target_w / max(glass.width, 1)
    target_h = int(glass.height * ratio)
    glass = glass.resize((target_w, target_h), Image.Resampling.LANCZOS)

    if abs(tilt_deg) > 0.01:
        glass = glass.rotate(tilt_deg, expand=True, resample=Image.Resampling.BICUBIC)

    # Soften edges so glasses sit on skin, not as a sticker slab
    alpha = glass.split()[3]
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=max(1, int(target_w * 0.012))))
    glass.putalpha(alpha)

    if opacity < 1.0:
        r, g, b, a = glass.split()
        a = a.point(lambda p: int(p * opacity))
        glass = Image.merge("RGBA", (r, g, b, a))

    x = int(cx * bw - glass.width / 2)
    y = int(cy * bh - glass.height / 2)

    # Gentle color harmony with underlying pixels (screen on RGB, keep alpha)
    under = base.crop((max(0, x), max(0, y), min(bw, x + glass.width), min(bh, y + glass.height)))
    under = under.resize(glass.size, Image.Resampling.LANCZOS)
    gr, gg, gb, ga = glass.split()
    ur, ug, ub, _ = under.split()
    sr = ImageChops.screen(gr, ur)
    sg = ImageChops.screen(gg, ug)
    sb = ImageChops.screen(gb, ub)
    glass = Image.merge("RGBA", (sr, sg, sb, ga))

    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    layer.paste(glass, (x, y), glass)
    out = Image.alpha_composite(base, layer)
    out = ImageEnhance.Contrast(out.convert("RGB")).enhance(1.02)
    out.save(out_path, "PNG", optimize=True)


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--base", required=True)
    p.add_argument("--glass", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--anchor", default="0.5,0.32,0.38", help="cx,cy,width (normalized)")
    p.add_argument("--opacity", type=float, default=0.88)
    p.add_argument("--tilt", type=float, default=0.0)
    args = p.parse_args()
    try:
        anchor = parse_anchor(args.anchor)
        composite_glasses(
            args.base,
            args.glass,
            args.out,
            anchor,
            opacity=args.opacity,
            tilt_deg=args.tilt,
        )
    except Exception as e:
        print(e, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

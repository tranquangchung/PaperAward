#!/usr/bin/env python3
"""Grid overlay for any figure PNG (works for papers whose paper_figures use src, not file).

Usage: python3 tools/fig_grid.py <image.png> <out_dir>
Writes <out_dir>/<name>-grid.png with red lines every 0.1, blue every 0.05.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont


def main():
    img_path, out_dir = sys.argv[1], sys.argv[2]
    im = Image.open(img_path).convert("RGB")
    W, H = im.size
    if W < 1000:
        im = im.resize((1000, round(1000 * H / W)))
        W, H = im.size
    dr = ImageDraw.Draw(im, "RGBA")
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 14)
    except Exception:
        font = ImageFont.load_default()
    for i in range(1, 20):
        f = i / 20
        major = i % 2 == 0
        col = (220, 38, 38, 150) if major else (37, 99, 235, 70)
        dr.line([f * W, 0, f * W, H], fill=col, width=1)
        dr.line([0, f * H, W, f * H], fill=col, width=1)
        if major:
            dr.text((f * W + 2, 2), f"{f:.1f}", fill=(220, 38, 38), font=font)
            dr.text((2, f * H + 2), f"{f:.1f}", fill=(220, 38, 38), font=font)
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, os.path.basename(img_path)[:-4] + "-grid.png")
    im.save(out)
    print(out, "(red lines every 0.1, blue every 0.05; x across the top, y down the left)")


if __name__ == "__main__":
    main()
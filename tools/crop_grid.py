#!/usr/bin/env python3
"""Crop a region of an image and overlay a grid in GLOBAL fractions.

Usage: python3 tools/crop_grid.py IMG x0 y0 x1 y1 SCALE OUT.png
Fractions 0..1 relative to the full image. Gridlines every 0.05 (blue),
red every 0.1, labeled with the fraction value.
"""
import sys
from PIL import Image, ImageDraw

img_path, x0, y0, x1, y1, scale, out = sys.argv[1:7] + [sys.argv[7]]
x0, y0, x1, y1 = float(x0), float(y0), float(x1), float(y1)
scale = float(scale)

im = Image.open(img_path).convert("RGB")
W, H = im.size
crop = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
cw, ch = crop.size
crop = crop.resize((int(cw * scale), int(ch * scale)), Image.LANCZOS)
d = ImageDraw.Draw(crop)

step = 0.05
f = 0.0
while f <= 1.0 + 1e-9:
    # vertical lines (global x)
    if x0 - 1e-9 <= f <= x1 + 1e-9:
        px = int((f - x0) * W * scale)
        col = (255, 0, 0) if abs(f * 10 - round(f * 10)) < 1e-9 and round(f * 100) % 10 == 0 else (0, 90, 255)
        d.line([(px, 0), (px, crop.size[1])], fill=col, width=1)
        d.text((px + 2, 2), f"{f:.2f}", fill=(255, 0, 0))
    # horizontal lines (global y)
    if y0 - 1e-9 <= f <= y1 + 1e-9:
        py = int((f - y0) * H * scale)
        col = (255, 0, 0) if round(f * 100) % 10 == 0 else (0, 90, 255)
        d.line([(0, py), (crop.size[0], py)], fill=col, width=1)
        d.text((2, py + 2), f"{f:.2f}", fill=(255, 0, 0))
    f += step

crop.save(out)
print(f"saved {out} {crop.size}")
#!/usr/bin/env python3
"""Crop a region of a paper figure and save an upscaled copy for inspection.

Usage: python3 tools/crop_fig.py <fig_png> <x0> <y0> <x1> <y1> [out_png] [zoom]
All coordinates are fractions 0..1 of the image.
"""
import sys
from PIL import Image


def main():
    src = sys.argv[1]
    x0, y0, x1, y1 = (float(v) for v in sys.argv[2:6])
    out = sys.argv[6] if len(sys.argv) > 6 else ".cache/crop.png"
    zoom = float(sys.argv[7]) if len(sys.argv) > 7 else 3.0
    im = Image.open(src).convert("RGB")
    w, h = im.size
    box = (int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))
    crop = im.crop(box)
    crop = crop.resize((int(crop.width * zoom), int(crop.height * zoom)), Image.LANCZOS)
    crop.save(out)
    print(f"wrote {out} {crop.size}px from {src} region {(x0, y0, x1, y1)}")


if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Find dark-pixel runs in a band of a figure image (for focus-box fitting).

Usage: figprobe.py <img> <x0> <y0> <x1> <y1> [gap] [axis]
  x0..x1, y0..y1 in pixels. gap = max merge gap in px (default 3).
  axis = 'x' (default: column runs) or 'y' (row runs).
Prints merged runs in px and as fractions of image width/height.
"""
import sys
from PIL import Image

def main():
    img = Image.open(sys.argv[1]).convert("L")
    W, H = img.size
    x0, y0, x1, y1 = (int(v) for v in sys.argv[2:6])
    gap = int(sys.argv[6]) if len(sys.argv) > 6 else 3
    axis = sys.argv[7] if len(sys.argv) > 7 else "x"
    px = img.load()
    dark = []
    if axis == "x":
        for cx in range(x0, x1):
            hit = any(px[cx, cy] < 120 for cy in range(y0, y1))
            dark.append((cx, hit))
    else:
        for cy in range(y0, y1):
            hit = any(px[cx, cy] < 120 for cx in range(x0, x1))
            dark.append((cy, hit))
    runs = []
    for coord, hit in dark:
        if not hit:
            continue
        if runs and coord - runs[-1][1] <= gap:
            runs[-1][1] = coord
        else:
            runs.append([coord, coord])
    denom = W if axis == "x" else H
    print(f"image {W}x{H}, axis {axis}, band x[{x0},{x1}) y[{y0},{y1}), gap<={gap}")
    for a, b in runs:
        print(f"  run {a}-{b} px  frac {a/denom:.3f}-{b/denom:.3f}")

if __name__ == "__main__":
    main()
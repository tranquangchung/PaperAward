#!/usr/bin/env python3
"""Measure the bounding box of a colored region in a figure.

Usage: python3 tools/figmeasure.py <img.png> [min_col_count]
Detects orange/salmon pixels (r>200, 100<g<210, b<170, r-b>60), reports
contiguous column runs with at least <min_col_count> matching pixels, and
the vertical extent inside each run. Coordinates printed as fractions 0..1.
"""
import sys
from PIL import Image


def is_orange(p):
    r, g, b = p
    return r > 200 and 100 < g < 210 and b < 170 and (r - b) > 60


def main():
    path = sys.argv[1]
    min_count = int(sys.argv[2]) if len(sys.argv) > 2 else 40
    img = Image.open(path).convert("RGB")
    w, h = img.size
    px = img.load()
    cols = [0] * w
    for x in range(w):
        c = 0
        for y in range(h):
            if is_orange(px[x, y]):
                c += 1
        cols[x] = c
    runs = []
    start = None
    for x in range(w):
        if cols[x] >= min_count:
            if start is None:
                start = x
        else:
            if start is not None:
                runs.append((start, x - 1))
                start = None
    if start is not None:
        runs.append((start, w - 1))
    print(f"image {w}x{h}")
    for a, b in runs:
        if b - a < 5:
            continue
        mid = (a + b) // 2
        ys = [y for y in range(h) if is_orange(px[mid, y])]
        ymin, ymax = min(ys), max(ys)
        print(f"run x {a/w:.3f}..{(b+1)/w:.3f} ({a}-{b}px)  "
              f"y at mid col {ymin/h:.3f}..{(ymax+1)/h:.3f}")


if __name__ == "__main__":
    main()
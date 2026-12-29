#!/usr/bin/env python3
"""QA helper: measure orange border rows in a step render + bright chip rows in fig grid."""
import sys
from PIL import Image

def orange_rows(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    rows = set()
    cols = set()
    px = im.load()
    for y in range(h):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if r > 220 and 100 < g < 200 and b < 90:
                rows.add(y)
                cols.add(x)
    if not rows:
        print(f"{path}: no orange")
        return
    print(f"{path}: size {w}x{h} orange rows {min(rows)}..{max(rows)} "
          f"norm y {min(rows)/h:.3f}..{max(rows)/h:.3f} cols {min(cols)}..{max(cols)} "
          f"norm x {min(cols)/w:.3f}..{max(cols)/w:.3f}")

def bright_bands(path, x0f, x1f, y0f, y1f, thresh=190):
    im = Image.open(path).convert("L")
    w, h = im.size
    px = im.load()
    x0, x1, y0, y1 = int(x0f*w), int(x1f*w), int(y0f*h), int(y1f*h)
    runs = []
    in_run = False
    for y in range(y0, y1):
        cnt = sum(1 for x in range(x0, x1, 2) if px[x, y] > thresh)
        hot = cnt > (x1-x0)//8
        if hot and not in_run:
            start = y
            in_run = True
        elif not hot and in_run:
            runs.append((start, y-1))
            in_run = False
    if in_run:
        runs.append((start, y1-1))
    print(f"{path} bright bands x[{x0f},{x1f}] y[{y0f},{y1f}]:")
    for a, b in runs:
        print(f"  rows {a}..{b}  norm {a/h:.3f}..{b/h:.3f}")

if __name__ == "__main__":
    base = ".cache/figanim/cosmos-policy-iclr2026"
    for s in (2, 7, 8):
        orange_rows(f"{base}/step{s}.png")
    grid = ".cache/figs/cosmos-policy-iclr2026/fig1.png"
    bright_bands(grid, 0.02, 0.30, 0.55, 0.72)   # left panel chips zone
    bright_bands(grid, 0.70, 0.98, 0.60, 0.80)   # right panel chips zone
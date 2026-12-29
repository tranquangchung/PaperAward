#!/usr/bin/env python3
"""Print saturated-color column clusters (bar groups) and legend bbox of a chart PNG.
Usage: python3 -I tools/figanim_cols.py <png> [yfrac_top yfrac_bot]"""
import sys
from PIL import Image

path = sys.argv[1]
ytop = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
ybot = float(sys.argv[3]) if len(sys.argv) > 3 else 0.90
im = Image.open(path).convert("RGB")
w, h = im.size
px = im.load()

def sat(p):
    return max(p) - min(p)

# column runs with saturated pixels inside the y band
cols = []
for x in range(w):
    n = 0
    for y in range(int(ytop * h), int(ybot * h)):
        if sat(px[x, y]) > 45:
            n += 1
            if n >= 4:
                break
    cols.append(n >= 4)

runs = []
x = 0
while x < w:
    if cols[x]:
        x0 = x
        gap = 0
        while x < w:
            if cols[x]:
                gap = 0
            else:
                gap += 1
                if gap > 4:
                    break
            x += 1
        runs.append((x0, x - gap))
    x += 1

# merge runs separated by <3px into groups (bars in a group touch)
groups = []
for r in runs:
    if groups and r[0] - groups[-1][1] <= 3:
        groups[-1] = (groups[-1][0], r[1])
    else:
        groups.append(list(r))
        groups[-1] = tuple(groups[-1])
groups = [tuple(g) for g in groups]

print(f"image {w}x{h}, {len(groups)} groups")
for i, (a, b) in enumerate(groups):
    print(f"g{i:2d} x {a/w:.4f}..{b/w:.4f}  w={(b-a)/w:.4f}")

# legend bbox: dark pixels in right-upper quadrant (text), x>0.35, y<0.35
xs, ys = [], []
for y in range(0, int(0.35 * h)):
    for x in range(int(0.35 * w), w):
        p = px[x, y]
        if sum(p) < 330:
            xs.append(x)
            ys.append(y)
if xs:
    print(f"legend bbox x {min(xs)/w:.4f}..{max(xs)/w:.4f} y {min(ys)/h:.4f}..{max(ys)/h:.4f}")
"""Print x-ranges (fractions) of colored-pixel column runs in a figure band.

Usage: python3 tools/figcols.py <img.png> <y0frac> <y1frac>
"""
import sys
from PIL import Image

path, y0, y1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
im = Image.open(path).convert("RGB")
W, H = im.size
px = im.load()
ya, yb = int(y0 * H), int(y1 * H)
runs = []
start = None
for x in range(W):
    cnt = 0
    for y in range(ya, yb, 2):
        r, g, b = px[x, y]
        if max(r, g, b) - min(r, g, b) > 24 or (r + g + b) / 3 < 200:
            cnt += 1
    on = cnt > 1
    if on and start is None:
        start = x
    elif not on and start is not None:
        if x - start > W * 0.01:
            runs.append((start, x))
        start = None
if start is not None:
    runs.append((start, W))
for a, b in runs:
    print(f"[{a / W:.3f}, {b / W:.3f}]")
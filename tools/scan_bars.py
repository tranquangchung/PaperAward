"""Scan a figure PNG for green (teal) bar x-ranges within a region.
Usage: python3 -I tools/scan_bars.py <png> <x0> <x1> <y0> <y1>
Prints x-fraction runs of columns containing greenish pixels."""
import sys
from PIL import Image

path, x0, x1, y0, y1 = sys.argv[1], *[float(a) for a in sys.argv[2:6]]
im = Image.open(path).convert('RGB')
W, H = im.size
px = im.load()
runs = []
prev = None
col_ys = {}
for xi in range(int(x0 * W), int(x1 * W)):
    ys = []
    for yi in range(int(y0 * H), int(y1 * H)):
        r, g, b = px[xi, yi]
        if g > r + 20 and g > b + 20 and g > 80:
            ys.append(yi)
    if len(ys) > 3:
        col_ys[xi] = ys
        if prev is not None and xi == prev + 1:
            runs[-1][1] = xi
        else:
            runs.append([xi, xi])
        prev = xi
for a, b in runs:
    ymin = min(min(col_ys[xi]) for xi in range(a, b + 1) if xi in col_ys)
    ymax = max(max(col_ys[xi]) for xi in range(a, b + 1) if xi in col_ys)
    print(f'x {a / W:.3f} - {b / W:.3f} (center {(a + b) / 2 / W:.3f}, w {(b - a) / W:.3f})  y {ymin / H:.3f} - {ymax / H:.3f}')
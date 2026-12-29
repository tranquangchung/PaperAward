#!/usr/bin/env python3
"""Measure bounding boxes of saturated (colored) pixels in a region of a PNG."""
import sys
from PIL import Image

def main():
    path = sys.argv[1]
    x0, y0, x1, y1 = [float(v) for v in sys.argv[2:6]]
    W, H = Image.open(path).size
    im = Image.open(path).convert("RGB")
    px = im.load()
    i0, j0 = int(x0 * W), int(y0 * H)
    i1, j1 = int(x1 * W), int(y1 * H)
    minx, miny, maxx, maxy = W, H, 0, 0
    dminx, dminy, dmaxx, dmaxy = W, H, 0, 0
    for j in range(j0, j1):
        for i in range(i0, i1):
            r, g, b = px[i, j]
            mx, mn = max(r, g, b), min(r, g, b)
            if mx > 120 and (mx - mn) > 40:  # saturated color
                minx, miny = min(minx, i), min(miny, j)
                maxx, maxy = max(maxx, i), max(maxy, j)
            if r < 90 and g < 90 and b < 90:  # dark text
                dminx, dminy = min(dminx, i), min(dminy, j)
                dmaxx, dmaxy = max(dmaxx, i), max(dmaxy, j)
    print(f"img {W}x{H} region {x0},{y0},{x1},{y1}")
    print(f"color x {minx/W:.3f}-{maxx/W:.3f}  y {miny/H:.3f}-{maxy/H:.3f}")
    print(f"dark  x {dminx/W:.3f}-{dmaxx/W:.3f}  y {dminy/H:.3f}-{dmaxy/H:.3f}")

if __name__ == "__main__":
    main()
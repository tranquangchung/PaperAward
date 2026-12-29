#!/usr/bin/env python3
"""Print bounding boxes of pixels matching a hue family in a PNG."""
import sys
from PIL import Image

def main():
    path, which = sys.argv[1], sys.argv[2]
    im = Image.open(path).convert("RGB")
    w, h = im.size
    if which == "line":
        y = int(sys.argv[3]); x0 = int(sys.argv[4]); x1 = int(sys.argv[5])
        px = im.load()
        prev = None
        for x in range(x0, x1):
            c = px[x, y]
            if c != prev:
                print(f"x={x} ({x/w:.3f}) {c}")
                prev = c
        return
    px = im.load()
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            hit = False
            if which == "orange":  # focus frame ~ (245,166,35)-ish
                hit = r > 200 and 120 < g < 200 and b < 90
            elif which == "purple":  # Contriever box fill ~ (200,170,230)
                hit = 160 < r < 230 and 140 < g < 200 and b > 200
            elif which == "blue":  # real doc box fill light blue
                hit = 190 < r < 235 and 210 < g < 245 and b > 235
            if hit:
                minx = min(minx, x); maxx = max(maxx, x)
                miny = min(miny, y); maxy = max(maxy, y)
    print(f"{path} {w}x{h} {which}: x {minx}..{maxx} y {miny}..{maxy} "
          f"fracs x0={minx/w:.3f} x1={(maxx+2)/w:.3f}")

if __name__ == "__main__":
    main()
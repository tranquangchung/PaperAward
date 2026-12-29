#!/usr/bin/env python3
"""Print contiguous runs of dark-text rows/cols inside a band of a PNG.

Usage: darkrows.py <png> <x0> <y0> <x1> <y1>   (fractions 0-1)
Prints row runs (y) and col runs (x) as fractions, for locating label edges.
"""
import sys
from PIL import Image


def runs(mask, start, scale):
    out = []
    i = 0
    n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j + 1 < n and (mask[j + 1] or (j + 2 < n and mask[j + 2])):
                j += 1
            out.append((round(start + i * scale, 4), round(start + (j + 1) * scale, 4)))
            i = j + 1
        else:
            i += 1
    return out


def main():
    png, x0, y0, x1, y1 = sys.argv[1], *map(float, sys.argv[2:6])
    im = Image.open(png).convert("L")
    w, h = im.size
    px = im.load()
    bx0, by0, bx1, by1 = int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)
    bw, bh = bx1 - bx0, by1 - by0
    rows = [sum(1 for x in range(bx0, bx1) if px[x, y] < 100) / bw > 0.03 for y in range(by0, by1)]
    cols = [sum(1 for y in range(by0, by1) if px[x, y] < 100) / bh > 0.03 for x in range(bx0, bx1)]
    print("row runs (y):", runs(rows, y0, (y1 - y0) / bh))
    print("col runs (x):", runs(cols, x0, (x1 - x0) / bw))


if __name__ == "__main__":
    main()
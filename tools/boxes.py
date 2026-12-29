#!/usr/bin/env python3
"""Print bounding boxes of orange focus rectangles in a figanim preview PNG."""
import sys
from PIL import Image

img = Image.open(sys.argv[1]).convert("RGB")
w, h = img.size
px = img.load()
pts = []
for y in range(0, h, 2):
    for x in range(0, w, 2):
        r, g, b = px[x, y]
        if r > 200 and 120 < g < 190 and b < 80:
            pts.append((x, y))
if not pts:
    print("no orange found")
    sys.exit(0)
# cluster by simple grid flood: group points whose boxes overlap after sorting
pts.sort(key=lambda p: (p[1], p[0]))
clusters = []
for x, y in pts:
    placed = False
    for c in clusters:
        if not (x < c[0] - 30 or x > c[2] + 30 or y < c[1] - 30 or y > c[3] + 30):
            c[0] = min(c[0], x); c[1] = min(c[1], y)
            c[2] = max(c[2], x); c[3] = max(c[3], y)
            placed = True
            break
    if not placed:
        clusters.append([x, y, x, y])
for c in clusters:
    print([round(v / w, 3) if i % 2 == 0 else round(v / h, 3) for i, v in enumerate(c)])
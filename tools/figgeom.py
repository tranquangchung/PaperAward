#!/usr/bin/env python3
"""Measure colored-element geometry in a figure PNG for figanim boxes.

Usage: python3 tools/figgeom.py <img.png> [family]
Classifies every pixel into hue families (blue/brown/green/olive/lgray/text/
dgray), runs connected components, prints bboxes as fractions (x0,y0,x1,y1).
"""
import sys
from collections import deque
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGB')
W, H = im.size
px = im.load()
print('size', W, H)

def fam(p):
    r, g, b = p
    if b - max(r, g) > 40:
        return 'blue'
    if r - g > 50 and r - b > 50:
        return 'brown'          # solid brown X arrow + dark-red dashed path
    if g - max(r, b) > 15:
        return 'green'          # dark-green triangles + green V arrow
    if r > 70 and g > 70 and b < r - 50 and abs(r - g) < 20:
        return 'olive'          # olive circles
    if max(p) - min(p) < 20:
        if r > 170:
            return 'lgray'      # light-gray triangle marker
        if r > 140:
            return 'text'
        if r > 80:
            return 'dgray'      # axis gray ~102 + mid grays
        return 'text'           # <80: black text/axes
    return None

masks = {}
for y in range(H):
    for x in range(W):
        f = fam(px[x, y])
        if f:
            masks.setdefault(f, set()).add((x, y))

only = sys.argv[2] if len(sys.argv) > 2 else None
for f, mask in sorted(masks.items()):
    if only and f != only:
        continue
    seen = set()
    comps = []
    for seed in sorted(mask):
        if seed in seen:
            continue
        seen.add(seed)
        comp = [seed]
        dq = deque([seed])
        while dq:
            x, y = dq.popleft()
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (x + dx, y + dy)
                    if q in mask and q not in seen:
                        seen.add(q)
                        comp.append(q)
                        dq.append(q)
        if len(comp) < 30:
            continue
        xs = [p[0] for p in comp]
        ys = [p[1] for p in comp]
        comps.append((len(comp), min(xs) / W, min(ys) / H,
                      (max(xs) + 1) / W, (max(ys) + 1) / H))
    comps.sort(reverse=True)
    print('== %s: %d comps' % (f, len(comps)))
    for n, x0, y0, x1, y1 in comps:
        print('  n=%d bbox=(%.3f,%.3f,%.3f,%.3f)' % (n, x0, y0, x1, y1))
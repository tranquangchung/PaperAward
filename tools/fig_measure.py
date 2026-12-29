"""Measure content column extents of a cropped figure PNG (helper for figcrop trims).

Usage: python3 tools/fig_measure.py <png> [row0 row1]
Reports, per column band: rightmost column with colored (saturated) pixels,
rightmost with any non-white pixels, and leftmost column of the black-text
block on the right half (to tell figure from body text).
"""
import sys
from PIL import Image

path = sys.argv[1]
r0 = int(sys.argv[2]) if len(sys.argv) > 2 else 0
r1 = int(sys.argv[3]) if len(sys.argv) > 3 else None
im = Image.open(path).convert("RGB")
w, h = im.size
r1 = r1 or h
px = im.load()
colored_right = 0
nonwhite_right = 0
for x in range(w):
    has_col = has_nw = False
    for y in range(r0, r1):
        r, g, b = px[x, y]
        if max(r, g, b) - min(r, g, b) > 40:
            has_col = True
        if r < 240 or g < 240 or b < 240:
            has_nw = True
        if has_col and has_nw:
            break
    if has_col:
        colored_right = x
    if has_nw:
        nonwhite_right = x
# leftmost dark-text column in the right half, rows = prose band
prose_left = w
for x in range(w // 2, w):
    dark = 0
    for y in range(int(h * 0.45), h):
        r, g, b = px[x, y]
        if r < 100 and g < 100 and b < 100:
            dark += 1
    if dark > 3:
        prose_left = x
        break
print(f"size={w}x{h} colored_right={colored_right} nonwhite_right={nonwhite_right} prose_left={prose_left}")
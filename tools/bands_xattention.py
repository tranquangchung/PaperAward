#!/usr/bin/env python3
"""Slice /tmp/xattention_full.png into 2600px bands with 120px overlap."""
import os
from PIL import Image

img = Image.open("/tmp/xattention_full.png").convert("RGB")
w, h = img.size
print("full size:", w, h)
px = img.load()
rows = []
for y in range(0, h, 4):
    dark = False
    for x in range(0, w, 16):
        r, g, b = px[x, y]
        if r < 240 or g < 240 or b < 240:
            dark = True
            break
    rows.append(dark)
last = max((i for i, d in enumerate(rows) if d), default=0) * 4
print("content ends at:", last)
BAND = 2600
OV = 120
y = 0
i = 0
while y < last:
    y1 = min(y + BAND, last + 40)
    img.crop((0, y, w, y1)).save(f"/tmp/xattention_band{i:02d}.png")
    print(f"band{i:02d}: y{y}-{y1}")
    if y1 >= last + 40:
        break
    y = y1 - OV
    i += 1
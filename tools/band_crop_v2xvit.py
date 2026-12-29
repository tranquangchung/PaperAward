#!/usr/bin/env python3
"""Band-crop the V2X-ViT full-page screenshot for visual review."""
from PIL import Image

img = Image.open("/tmp/v2xvit_full.png")
w, h = img.size
px = img.load()
# find content bottom: last row with a non-background pixel
bottom = h
bg = px[5, h - 1][:3]
for y in range(h - 1, -1, -1):
    row_has = False
    for x in range(0, w, 24):
        if px[x, y][:3] != bg:
            row_has = True
            break
    if row_has:
        bottom = y
        break
print("size", w, h, "content bottom", bottom)
band = 2400
n = 0
y = 0
while y < bottom:
    y2 = min(y + band, bottom + 20)
    img.crop((0, y, w, y2)).save(f"/tmp/v2xvit_band{n}.png")
    print("band", n, y, y2)
    y += band
    n += 1
print("bands:", n)
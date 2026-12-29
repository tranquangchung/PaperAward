#!/usr/bin/env python3
"""Band-crop /tmp/martinez_full.png into overlapping horizontal strips for review."""
from PIL import Image

src = "/tmp/martinez_full.png"
img = Image.open(src)
w, h = img.size
print("full size:", w, h)

band = 2600
overlap = 120
y = 0
i = 0
while y < h:
    top = max(0, y - (overlap if i > 0 else 0))
    bottom = min(h, y + band)
    img.crop((0, top, w, bottom)).save(f"/tmp/martinez_band{i:02d}.png")
    print(f"band{i:02d}: {top}-{bottom}")
    y += band
    i += 1
print("bands:", i)
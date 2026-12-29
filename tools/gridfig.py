#!/usr/bin/env python3
"""gridfig.py <pid> <figN> — labelled 0.1 grid overlay; like figanim.py grid but
works when paper_figures 'file' paths are non-standard. Reads assets/figs/<pid>/<figN>.png."""
import sys
from PIL import Image, ImageDraw

pid, fig = sys.argv[1], sys.argv[2]
img = Image.open(f"assets/figs/{pid}/{fig}.png").convert("RGB")
W, H = img.size
d = ImageDraw.Draw(img)
for i in range(1, 10):
    x, y = int(W * i / 10), int(H * i / 10)
    d.line([(x, 0), (x, H)], fill=(255, 0, 0), width=1)
    d.line([(0, y), (W, y)], fill=(255, 0, 0), width=1)
    d.text((x + 2, 2), f"{i/10:.1f}", fill=(255, 0, 0))
    d.text((2, y + 2), f"{i/10:.1f}", fill=(255, 0, 0))
for i in range(1, 20):
    x, y = int(W * i / 20), int(H * i / 20)
    d.line([(x, 0), (x, H)], fill=(0, 90, 255), width=1)
    d.line([(0, y), (W, y)], fill=(0, 90, 255), width=1)
out = f".cache/figanim/{pid}/{fig}-grid.png"
import os
os.makedirs(os.path.dirname(out), exist_ok=True)
img.save(out)
print(f"{out}  {W}x{H}")
#!/usr/bin/env python3
"""Prepare figures for teaching-machine-reading-nips2015 (hau0765)."""
from PIL import Image
import os

OUT = "assets/figs/teaching-machine-reading-nips2015"
SRC = ".cache/hau0765_figs"
os.makedirs(OUT, exist_ok=True)


def load(p):
    im = Image.open(p)
    if im.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", im.size, (255, 255, 255))
        rgba = im.convert("RGBA")
        bg.paste(rgba, mask=rgba.split()[-1])
        im = bg
    else:
        im = im.convert("RGB")
    return im


def save(im, out):
    if max(im.size) > 2200:
        r = 2200 / max(im.size)
        im = im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)
    im.quantize(colors=256, method=Image.MEDIANCUT).save(out, optimize=True)
    print(out, im.size)


# fig2: Figure 2 Precision@Recall (single image, just flatten + optimize)
save(load(f"{SRC}/x1.png"), f"{OUT}/fig2.png")

# fig3: Figure 10 - three attention panels side by side
panels = [load(f"{SRC}/x{n}.png") for n in ("12", "13", "14")]
w = sum(p.width for p in panels) + 40
h = max(p.height for p in panels)
grid = Image.new("RGB", (w, h), (255, 255, 255))
x = 0
for p in panels:
    grid.paste(p, (x, 0))
    x += p.width + 20
save(grid, f"{OUT}/fig3.png")
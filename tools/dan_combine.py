#!/usr/bin/env python3
"""Combine DAN panels and optimize figures for assets/figs/dan-icml2015/."""
from PIL import Image
import os

os.makedirs("assets/figs/dan-icml2015", exist_ok=True)

def load(p):
    im = Image.open(p)
    if im.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im.convert("RGBA"), mask=im.convert("RGBA").split()[-1])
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

# fig1 architecture
save(load(".cache/dan_fig1.png"), "assets/figs/dan-icml2015/fig1_architecture.png")

# fig2: 2x2 t-SNE grid (a)(b) top = DDC, (c)(d) bottom = DAN
a, b, c, d = (load(f".cache/dan_{n}.png") for n in ("ddcs", "ddct", "dans", "dant"))
w = max(a.width, b.width, c.width, d.width)
h = max(a.height, b.height, c.height, d.height)
grid = Image.new("RGB", (2 * w + 30, 2 * h + 30), (255, 255, 255))
for i, im in enumerate([a, b, c, d]):
    grid.paste(im, ((i % 2) * (w + 30) + (w - im.width) // 2, (i // 2) * (h + 30) + (h - im.height) // 2))
save(grid, "assets/figs/dan-icml2015/fig2_tsne.png")

# fig3: 1x2 analysis panels
e, f = load(".cache/dan_adist.png"), load(".cache/dan_sens.png")
w3 = max(e.width, f.width)
h3 = max(e.height, f.height)
row = Image.new("RGB", (w3 * 2 + 30, h3), (255, 255, 255))
row.paste(e, ((w3 - e.width) // 2, (h3 - e.height) // 2))
row.paste(f, (w3 + 30 + (w3 - f.width) // 2, (h3 - f.height) // 2))
save(row, "assets/figs/dan-icml2015/fig3_analysis.png")
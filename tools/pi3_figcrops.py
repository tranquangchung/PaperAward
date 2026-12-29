"""Crop pi3 figure crops: remove caption remnants / title / sidebar contamination."""
import os
from PIL import Image

SRC = ".cache/figs/2507.13347"
DST = "assets/figs/pi3-iclr2026"
os.makedirs(DST, exist_ok=True)

for n in ("fig1", "fig2", "fig3", "fig4", "fig5", "fig7"):
    im = Image.open(os.path.join(SRC, n + ".png"))
    print(n, im.size)

# fig1: keep collage + radar; drop title/authors (top) and cut caption (bottom)
im = Image.open(os.path.join(SRC, "fig1.png"))
w, h = im.size
im.crop((0, int(0.245 * h), w, int(0.958 * h))).save(os.path.join(DST, "fig1.png"))

# fig2: drop cut caption line at bottom
im = Image.open(os.path.join(SRC, "fig2.png"))
w, h = im.size
im.crop((0, 0, w, int(0.935 * h))).save(os.path.join(DST, "fig2.png"))

# fig3: clean, copy as is
Image.open(os.path.join(SRC, "fig3.png")).save(os.path.join(DST, "fig3.png"))

# fig4: drop cut caption at bottom
im = Image.open(os.path.join(SRC, "fig4.png"))
w, h = im.size
im.crop((0, 0, w, int(0.885 * h))).save(os.path.join(DST, "fig4.png"))

# fig5: drop contaminated top band (remnant row above headers)
im = Image.open(os.path.join(SRC, "fig5.png"))
w, h = im.size
im.crop((0, int(0.045 * h), w, h)).save(os.path.join(DST, "fig5.png"))

# fig7: clean, copy as is
Image.open(os.path.join(SRC, "fig7.png")).save(os.path.join(DST, "fig7.png"))

print("done")
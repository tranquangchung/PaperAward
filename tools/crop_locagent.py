#!/usr/bin/env python3
"""Crop Figures 1, 2, 4 from the LocAgent paper PDF (2503.09089)."""
import json
import os

import pymupdf

PDF = ".cache/pdfs/2503.09089.pdf"
OUT = "assets/figs/locagent-acl2025"
Z = 3.0
PAD = 6

FIGS = [
    ("fig1.png", 0, pymupdf.Rect(304, 211, 542, 381)),
    ("fig2.png", 3, pymupdf.Rect(66, 66, 528, 272)),
    ("fig4.png", 8, pymupdf.Rect(66, 53, 297, 187)),
]

doc = pymupdf.open(PDF)
os.makedirs(OUT, exist_ok=True)
manifest = []

for name, pno, rect in FIGS:
    page = doc[pno]
    # ink-trim scan: find dark pixels inside the rect
    pix = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=rect)
    import struct

    img = pix.samples
    w, h, n = pix.width, pix.height, pix.n
    minx, miny, maxx, maxy = w, h, -1, -1
    step = 2
    for y in range(0, h, step):
        row = y * w * n
        for x in range(0, w, step):
            i = row + x * n
            if img[i] < 240 and img[i + 1] < 240 and img[i + 2] < 240:
                if x < minx:
                    minx = x
                if x > maxx:
                    maxx = x
                if y < miny:
                    miny = y
                if y > maxy:
                    maxy = y
    if maxx < 0:
        print(name, "NO INK, skipping trim")
        tr = rect
    else:
        x0 = max(rect.x0 + (minx - PAD) / Z, rect.x0)
        y0 = max(rect.y0 + (miny - PAD) / Z, rect.y0)
        x1 = min(rect.x0 + (maxx + PAD) / Z, rect.x1)
        y1 = min(rect.y0 + (maxy + PAD) / Z, rect.y1)
        tr = pymupdf.Rect(x0, y0, x1, y1)
    pix2 = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=tr)
    path = os.path.join(OUT, name)
    pix2.save(path)
    print(name, pno, "rect", [round(v, 1) for v in tr], "->", pix2.width, "x", pix2.height)

# captions verbatim from the paper JSON
d = json.load(open("data/papers/nlp/locagent-acl2025.json"))
caps = {f["file"].split("/")[-1]: f["caption"] for f in d["paper_figures"]}
mani = [
    {"file": f"assets/figs/locagent-acl2025/{name}", "caption": caps.get(name, "")}
    for name, _, _ in FIGS
]
with open(os.path.join(OUT, "manifest.json"), "w") as fh:
    json.dump(mani, fh, indent=2, ensure_ascii=False)
print("manifest written")
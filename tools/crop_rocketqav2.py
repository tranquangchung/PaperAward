#!/usr/bin/env python3
"""Crop Figures 1, 2, 3 from the RocketQAv2 paper PDF (2110.07367)."""
import json
import os

import pymupdf

PDF = ".cache/pdfs/2110.07367.pdf"
OUT = "assets/figs/rocketqav2-emnlp2021"
Z = 3.0
PAD = 6

FIGS = [
    ("fig1.png", 2, pymupdf.Rect(304, 65, 545, 254)),
    ("fig2.png", 3, pymupdf.Rect(66, 65, 300, 182)),
    ("fig3.png", 4, pymupdf.Rect(66, 150, 300, 298)),
]

doc = pymupdf.open(PDF)
os.makedirs(OUT, exist_ok=True)

for name, pno, rect in FIGS:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=rect)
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

d = json.load(open("data/papers/nlp/rocketqav2-emnlp2021.json"))
caps = {f["file"].split("/")[-1]: f["caption"] for f in d["paper_figures"]}
mani = [
    {"file": f"assets/figs/rocketqav2-emnlp2021/{name}", "caption": caps.get(name, "")}
    for name, _, _ in FIGS
]
with open(os.path.join(OUT, "manifest.json"), "w") as fh:
    json.dump(mani, fh, indent=2, ensure_ascii=False)
print("manifest written")
#!/usr/bin/env python3
"""Crop Figure 1 and Figure 2 from the coCondenser paper (arXiv 2108.05540)."""
import json
import os
import pymupdf

PDF = ".cache/pdfs/2108.05540.pdf"
OUT = "assets/figs/cocondenser-acl2022"
PAPER = "data/papers/nlp/cocondenser-acl2022.json"
Z = 3.0
PAD = 6

FIGS = [
    # name, page (0-indexed), crop window (x0, y0, x1, y1) in PDF points
    ("fig1-condenser-architecture", 1, (304.0, 552.0, 528.0, 721.0)),
    ("fig2-pipelines", 4, (70.0, 63.0, 520.0, 337.0)),
]

doc = pymupdf.open(PDF)
caps = {f["file"].split("/")[-1].removesuffix(".png"): f["caption"]
        for f in json.load(open(PAPER))["paper_figures"]}

manifest = {}
for name, pno, (x0, y0, x1, y1) in FIGS:
    page = doc[pno]
    pm = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z),
                         clip=pymupdf.Rect(x0, y0, x1, y1))
    w, h = pm.width, pm.height
    data = pm.samples
    minx, miny, maxx, maxy = w, h, 0, 0
    for yy in range(0, h, 2):
        for xx in range(0, w, 2):
            i = (yy * w + xx) * pm.n
            if any(data[i + c] < 240 for c in range(3)):
                minx = min(minx, xx); maxx = max(maxx, xx)
                miny = min(miny, yy); maxy = max(maxy, yy)
    tr = pymupdf.Rect(x0 + (minx - PAD) / Z, y0 + (miny - PAD) / Z,
                      x0 + (maxx + PAD) / Z, y0 + (maxy + PAD) / Z)
    tr = tr & page.rect
    pm2 = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=tr)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".png")
    pm2.save(path)
    manifest[name] = {"caption": caps.get(name, ""), "page": pno,
                      "rect": list(tr), "size": [pm2.width, pm2.height]}
    print(path, pm2.width, "x", pm2.height)

with open(os.path.join(OUT, "manifest.json"), "w") as fh:
    json.dump(manifest, fh, indent=2, ensure_ascii=False)
print("manifest written")
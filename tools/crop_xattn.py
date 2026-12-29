#!/usr/bin/env python3
"""Crop figures from arXiv 2503.16428 (XAttention, ICML 2025)."""
import json
import os
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, ".cache", "pdfs", "2503.16428.pdf")
OUT = os.path.join(ROOT, "assets", "figs", "xattention-icml2025")
JSON_PATH = os.path.join(ROOT, "data", "papers", "ml", "xattention-icml2025.json")

with open(JSON_PATH) as fh:
    paper = json.load(fh)
caps = {os.path.basename(f["file"]): f["caption"] for f in paper["paper_figures"]}

Z = 3.0
figs = [
    ("fig1", 1, pymupdf.Rect(50, 60, 296, 153)),    # left col, above Fig 1 caption
    ("fig2", 1, pymupdf.Rect(302, 60, 546, 152)),   # right col, above Fig 2 caption
    ("fig3", 4, pymupdf.Rect(50, 212, 545, 440)),   # video frames + prompt, above Fig 3 caption
    ("fig4", 6, pymupdf.Rect(50, 60, 545, 162)),    # speedup chart, above Fig 4 caption
    ("fig5", 6, pymupdf.Rect(50, 205, 296, 338)),   # left col, above Fig 5 caption
]

os.makedirs(OUT, exist_ok=True)
doc = pymupdf.open(PDF)
manifest = {"paper_id": "xattention-icml2025", "figures": []}

for name, pno, rect in figs:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=rect)
    w, h = pix.width, pix.height
    samples = pix.samples
    n = pix.n
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(0, h, 2):
        row = y * w * n
        for x in range(0, w, 2):
            o = row + x * n
            if samples[o] < 240 or samples[o + 1] < 240 or samples[o + 2] < 240:
                if x < minx:
                    minx = x
                if x > maxx:
                    maxx = x
                if y < miny:
                    miny = y
                if y > maxy:
                    maxy = y
    PAD = 6
    minx = max(0, minx - PAD)
    miny = max(0, miny - PAD)
    maxx = min(w - 1, maxx + PAD)
    maxy = min(h - 1, maxy + PAD)
    sub_rect = pymupdf.Rect(rect.x0 + minx / Z, rect.y0 + miny / Z,
                            rect.x0 + (maxx + 1) / Z, rect.y0 + (maxy + 1) / Z)
    pix2 = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=sub_rect)
    fname = name + ".png"
    pix2.save(os.path.join(OUT, fname))
    manifest["figures"].append({
        "id": name, "file": fname,
        "caption": caps.get(fname, ""),
        "page": pno + 1, "width": pix2.width, "height": pix2.height,
    })
    print(f"{fname}: page {pno+1} bounds {sub_rect} -> {pix2.width}x{pix2.height}")

doc.close()
with open(os.path.join(OUT, "manifest.json"), "w") as fh:
    json.dump(manifest, fh, indent=2)
print("manifest written")
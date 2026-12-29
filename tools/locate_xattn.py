#!/usr/bin/env python3
"""Locate figure captions and image/drawing bounds in arXiv 2503.16428."""
import os
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, ".cache", "pdfs", "2503.16428.pdf")
doc = pymupdf.open(PDF)
print("pages:", doc.page_count)
for pno in range(min(doc.page_count, 12)):
    page = doc[pno]
    hits = []
    for b in page.get_text("blocks"):
        txt = b[4].strip().replace("\n", " ")[:70]
        if txt.lower().startswith("figure ") or txt.lower().startswith("table "):
            hits.append((round(b[0]), round(b[1]), round(b[2]), round(b[3]), txt))
    imgs = page.get_image_info()
    ib = [(round(r["bbox"][0]), round(r["bbox"][1]), round(r["bbox"][2]), round(r["bbox"][3])) for r in imgs]
    print(f"--- page {pno+1} rect={page.rect} images={len(imgs)}")
    for h in hits:
        print("  cap:", h)
    for b in ib[:8]:
        print("  img:", b)
doc.close()
#!/usr/bin/env python3
"""Show text-block y-layout near figure regions in 2503.16428."""
import os
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
doc = pymupdf.open(os.path.join(ROOT, ".cache", "pdfs", "2503.16428.pdf"))
for pno, ylo, yhi in [(1, 0, 200), (4, 180, 480), (6, 0, 360)]:
    page = doc[pno]
    print(f"=== page {pno+1}")
    for b in sorted(page.get_text("blocks"), key=lambda b: b[1]):
        y0, y1 = b[1], b[3]
        if ylo <= y0 <= yhi:
            print(f"  y{round(y0)}-{round(y1)} x{round(b[0])}-{round(b[2])}: {b[4].strip()[:60]!r}")
doc.close()
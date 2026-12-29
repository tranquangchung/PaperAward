#!/usr/bin/env python3
"""Re-crop SAGPool (arXiv 1904.08082) figures with tight clips (no header/text bleed)."""
import pymupdf

SRC = ".cache/figs/1904.08082/paper.pdf"
OUT = ".cache/figs/1904.08082"
doc = pymupdf.open(SRC)

CLIPS = {
    "fig1": (2, (60, 75, 536, 268)),
    "fig2": (3, (292, 75, 548, 340)),
    "fig3": (5, (292, 200, 565, 384)),
}
for name, (pno, rect) in CLIPS.items():
    page = doc[pno]
    pix = page.get_pixmap(dpi=200, clip=pymupdf.Rect(*rect))
    pix.save(f"{OUT}/{name}.png")
    print(name, pix.width, "x", pix.height)
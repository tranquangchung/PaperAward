#!/usr/bin/env python3
"""Manually crop a figure region from a paper PDF.

Usage:
  python3 tools/fig_manual.py <arxiv_id> <page_no> <x0,y0,x1,y1> <out_name> [--scale S]

page_no is 1-based. Coordinates are PDF points, absolute.
Renders the clip at scale S (default 2.5, matching figcrop.py).
"""
import sys
import pymupdf


def main():
    arxiv_id, page_no, coords, out_name = sys.argv[1:5]
    page_no = int(page_no)
    scale = 2.5
    if len(sys.argv) > 6 and sys.argv[5] == "--scale":
        scale = float(sys.argv[6])
    x0, y0, x1, y1 = [float(v) for v in coords.split(",")]
    doc = pymupdf.open(f".cache/figs/{arxiv_id}/paper.pdf")
    page = doc[page_no - 1]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), clip=clip)
    out = f".cache/figs/{arxiv_id}/{out_name}"
    pix.save(out)
    print(f"saved {out}  {pix.width}x{pix.height}")


if __name__ == "__main__":
    main()
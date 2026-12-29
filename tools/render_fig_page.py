"""Render a standalone single-figure PDF's first page, trimmed, to PNG.

Usage: python3 -I tools/render_fig_page.py <in.pdf> <out.png> [zoom]
For figure PDFs from arXiv source tarballs (one figure per page).
"""
import sys, io
import pymupdf
from PIL import Image, ImageChops

def trim_white(pix):
    img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    bg = Image.new("RGB", img.size, (255, 255, 255))
    bbox = ImageChops.difference(img, bg).getbbox()
    if bbox:
        pad = 8
        l = max(0, bbox[0] - pad); t = max(0, bbox[1] - pad)
        r = min(img.width, bbox[2] + pad); b = min(img.height, bbox[3] + pad)
        img = img.crop((l, t, r, b))
    return img

pdf, out = sys.argv[1], sys.argv[2]
zoom = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
doc = pymupdf.open(pdf)
page = doc[0]
pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
img = trim_white(pix)
img.save(out)
print(f"saved {out} {img.size} from {pdf}")
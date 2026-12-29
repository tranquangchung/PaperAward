"""Render a fixed page region of a PDF to a trimmed PNG.

Usage: python3 -I tools/fig_render.py <pdf> <page0> <x0,y0,x1,y1> <out.png> [zoom]
For figures whose caption sits beside/inside the image band, where
tools/fig_extract.py's caption-bounded region picks the wrong clip.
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
        l = max(0, bbox[0]-pad); t = max(0, bbox[1]-pad)
        r = min(img.width, bbox[2]+pad); b = min(img.height, bbox[3]+pad)
        img = img.crop((l, t, r, b))
    return img

pdf, pno, rect, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
zoom = float(sys.argv[5]) if len(sys.argv) > 5 else 2.5
x0, y0, x1, y1 = [float(v) for v in rect.split(",")]
doc = pymupdf.open(pdf)
page = doc[pno]
pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=pymupdf.Rect(x0, y0, x1, y1))
img = trim_white(pix)
img.save(out)
print(f"page {pno}: saved {out} {img.size}")
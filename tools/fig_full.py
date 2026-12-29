"""Render full-width region above a caption, trimmed. Usage: fig_full.py <pdf> <out.png> <label> [zoom]"""
import sys, io
import pymupdf
from PIL import Image, ImageChops

def trim_white(img):
    bg = Image.new("RGB", img.size, (255, 255, 255))
    bbox = ImageChops.difference(img, bg).getbbox()
    if bbox:
        l = max(0, bbox[0]-8); t = max(0, bbox[1]-8)
        r = min(img.width, bbox[2]+8); b = min(img.height, bbox[3]+8)
        img = img.crop((l, t, r, b))
    return img

pdf, out, label = sys.argv[1], sys.argv[2], sys.argv[3]
zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 2.5
doc = pymupdf.open(pdf)
for pno in range(len(doc)):
    rects = doc[pno].search_for(label)
    if rects:
        break
cap = rects[0]
W = doc[pno].rect.width
top = 40.0
for word in ("Figure", "Table"):
    for r2 in doc[pno].search_for(word):
        if r2.y1 < cap.y0 - 5:
            top = max(top, r2.y1 + 1)
clip = pymupdf.Rect(15, top, W - 15, cap.y1 + 2)
pix = doc[pno].get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip)
trim_white(Image.open(io.BytesIO(pix.tobytes("png")))).save(out)
print(f"page {pno} label {label} -> {out} clip={clip}")
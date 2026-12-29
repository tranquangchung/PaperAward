"""Render an explicit rect of a PDF page to PNG. Usage: python3 -I tools/clipfig.py <pdf> <page0> <x0,y0,x1,y1> <out.png> [zoom]"""
import sys, io
import fitz
from PIL import Image, ImageChops

pdf, pno, rect, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
zoom = float(sys.argv[5]) if len(sys.argv) > 5 else 2.5
x0, y0, x1, y1 = [float(v) for v in rect.split(",")]
doc = fitz.open(pdf)
pix = doc[pno].get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=fitz.Rect(x0, y0, x1, y1))
img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
bg = Image.new("RGB", img.size, (255, 255, 255))
bbox = ImageChops.difference(img, bg).getbbox()
if bbox:
    pad = 8
    img = img.crop((max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(img.width, bbox[2]+pad), min(img.height, bbox[3]+pad)))
img.save(out)
print(f"{out} {img.size}")
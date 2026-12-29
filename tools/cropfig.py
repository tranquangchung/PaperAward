import sys
import pymupdf

# usage: python3 -I tools/cropfig.py <pdf> <page_1based> <L,T,R,B> <out.png> [zoom]
pdf_path, page_no = sys.argv[1], int(sys.argv[2])
L, T, R, B = [float(v) for v in sys.argv[3].split(",")]
out = sys.argv[4]
z = float(sys.argv[5]) if len(sys.argv) > 5 else 3.0
doc = pymupdf.open(pdf_path)
page = doc[page_no - 1]
pix = page.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=pymupdf.Rect(L, T, R, B))
pix.save(out)
print("saved", out, pix.width, "x", pix.height)
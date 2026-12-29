import sys
import pymupdf

pdf_path, out_path, page_no = sys.argv[1], sys.argv[2], int(sys.argv[3])
doc = pymupdf.open(pdf_path)
page = doc[page_no - 1]
pix = page.get_pixmap(matrix=pymupdf.Matrix(2.5, 2.5))
pix.save(out_path)
print(out_path, pix.width, pix.height)
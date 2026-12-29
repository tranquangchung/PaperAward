import sys
import fitz

pdf_path = sys.argv[1]
pages = [int(p) for p in sys.argv[2].split(",")]
doc = fitz.open(pdf_path)
for pno in pages:
    page = doc[pno - 1]
    pix = page.get_pixmap(dpi=150)
    out = sys.argv[3].replace("{p}", str(pno))
    pix.save(out)
    print(out, pix.width, pix.height)
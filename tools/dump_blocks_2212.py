import sys
import pymupdf

doc = pymupdf.open(".cache/pdfs/2212.05231.pdf")
pages = [int(p) for p in sys.argv[1:]]
for pno in pages:
    page = doc[pno - 1]
    print(f"===== PAGE {pno} (rect {page.rect}) =====")
    for b in page.get_text("blocks"):
        x0, y0, x1, y1, text = b[0], b[1], b[2], b[3], b[4]
        t = " ".join(text.split())[:70]
        print(f"  [{x0:6.1f},{y0:6.1f},{x1:6.1f},{y1:6.1f}] {t}")
    for im in page.get_image_info():
        bb = im["bbox"]
        print(f"  IMG [{bb[0]:6.1f},{bb[1]:6.1f},{bb[2]:6.1f},{bb[3]:6.1f}]")
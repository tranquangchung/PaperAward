import pymupdf, sys

doc = pymupdf.open(sys.argv[1])
for pno in (1, 7):
    page = doc[pno]
    print(f"=== page {pno} rect={page.rect}")
    for b in page.get_text("blocks"):
        x0, y0, x1, y1, text = b[0], b[1], b[2], b[3], b[4]
        first = text.strip().split("\n")[0][:60]
        print(f"  [{round(x0)},{round(y0)},{round(x1)},{round(y1)}] {first!r}")
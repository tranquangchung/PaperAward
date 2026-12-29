import sys
import fitz  # pymupdf

pdf_path = sys.argv[1]
terms = sys.argv[2:]
doc = fitz.open(pdf_path)
for pno in range(len(doc)):
    page = doc[pno]
    words = page.get_text("words")  # x0,y0,x1,y1,word
    hits = [w for w in words if any(t in w[4] for t in terms)]
    if hits:
        print(f"--- page {pno+1} ---")
        for w in sorted(hits, key=lambda w: (round(w[1]), w[0])):
            print(f"x0={w[0]:7.1f} y0={w[1]:7.1f}  {w[4]}")
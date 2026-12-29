import sys
import fitz

src = sys.argv[1]
dst = sys.argv[2]
doc = fitz.open(src)
with open(dst, "w", encoding="utf-8") as f:
    for i, page in enumerate(doc):
        f.write(f"\n===== PAGE {i+1} =====\n")
        f.write(page.get_text())
print(f"pages: {len(doc)}")
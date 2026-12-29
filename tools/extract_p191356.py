import sys
from pypdf import PdfReader

src, dst = sys.argv[1], sys.argv[2]
r = PdfReader(src)
with open(dst, "w", encoding="utf-8") as f:
    for i, p in enumerate(r.pages, 1):
        f.write(f"=== PAGE {i} ===\n")
        f.write(p.extract_text() or "")
        f.write("\n")
print("pages:", len(r.pages))
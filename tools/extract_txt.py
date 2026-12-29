import sys
from pypdf import PdfReader

src, dst = sys.argv[1], sys.argv[2]
r = PdfReader(src)
parts = []
for p in r.pages:
    parts.append(p.extract_text() or "")
with open(dst, "w") as f:
    f.write("\n".join(parts))
print("pages:", len(r.pages))
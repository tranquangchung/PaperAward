import os
from pypdf import PdfReader

src = ".cache/1611.04558.pdf"
dst = ".cache/1611.04558.txt"
assert not os.path.exists(dst), "refuse to overwrite existing txt"

r = PdfReader(src)
parts = []
for p in r.pages:
    parts.append(p.extract_text() or "")
text = "\n".join(parts)
with open(dst, "w") as f:
    f.write(text)
print("pages:", len(r.pages), "chars:", len(text))
import sys
from pypdf import PdfReader

src = ".cache/xu-deconvolution-nips2014.pdf"
out = ".cache/xu-deconvolution-nips2014.txt"
r = PdfReader(src)
parts = []
for i, page in enumerate(r.pages):
    t = page.extract_text() or ""
    parts.append(f"\n===== PAGE {i+1} =====\n{t}")
with open(out, "w", encoding="utf-8") as f:
    f.write("".join(parts))
print(f"{len(r.pages)} pages -> {out}")
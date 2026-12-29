from pypdf import PdfReader
import sys

src, dst = sys.argv[1], sys.argv[2]
r = PdfReader(src)
parts = []
for i, p in enumerate(r.pages, 1):
    parts.append(f"=== PAGE {i} ===\n")
    parts.append(p.extract_text() or "")
    parts.append("\n")
text = "".join(parts)
with open(dst, "w") as f:
    f.write(text)
print(len(text), "chars,", len(r.pages), "pages")
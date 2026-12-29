import sys
import pymupdf

pdf_path, out_path = sys.argv[1], sys.argv[2]
doc = pymupdf.open(pdf_path)
lines = []
for page in doc:
    lines.append(page.get_text())
with open(out_path, "w") as f:
    f.write("\n".join(lines))
print(f"pages: {len(doc)}")
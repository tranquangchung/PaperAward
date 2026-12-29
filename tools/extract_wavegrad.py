import sys
from pypdf import PdfReader

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/wavegrad.pdf"
out = "/tmp/wavegrad-paper.txt"
reader = PdfReader(src)
parts = []
for i, page in enumerate(reader.pages):
    t = page.extract_text() or ""
    parts.append(f"=== PAGE {i+1} ===\n{t}")
with open(out, "w") as f:
    f.write("\n".join(parts))
print("pages:", len(reader.pages), "chars:", sum(len(p) for p in parts))
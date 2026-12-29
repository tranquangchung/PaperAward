from pypdf import PdfReader
import sys
r = PdfReader(sys.argv[1])
out = "\n".join(p.extract_text() or "" for p in r.pages)
with open(sys.argv[2], "w") as f:
    f.write(out)
print(f"{len(r.pages)} pages, {len(out)} chars")
#!/usr/bin/env python3
"""Extract text from a PDF to .txt (one arg: pdf path). Corpus helper."""
import sys
from pypdf import PdfReader

src, dst = sys.argv[1], sys.argv[2]
r = PdfReader(src)
with open(dst, "w") as f:
    for p in r.pages:
        f.write(p.extract_text() or "")
        f.write("\n")
print(f"{dst}: {len(r.pages)} pages")
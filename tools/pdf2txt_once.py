#!/usr/bin/env python3
"""Extract text from a PDF to .txt (argv[1]=pdf, argv[2]=out)."""
import sys
from pypdf import PdfReader

src, dst = sys.argv[1], sys.argv[2]
r = PdfReader(src)
with open(dst, "w", encoding="utf-8") as f:
    for p in r.pages:
        f.write((p.extract_text() or "") + "\n")
print(f"{len(r.pages)} pages -> {dst}")
#!/usr/bin/env python3
"""Extract text from a cached PDF into a .txt (never overwrite). Usage: extract_pdf.py <pdf> <txt>"""
import sys
import os
import fitz

pdf, txt = sys.argv[1], sys.argv[2]
if os.path.exists(txt):
    print(f"REFUSE: {txt} exists")
    sys.exit(1)
doc = fitz.open(pdf)
parts = []
for i, page in enumerate(doc):
    parts.append(f"\n=== PAGE {i + 1} ===\n" + page.get_text())
with open(txt, "w") as f:
    f.write("\n".join(parts))
print(f"wrote {txt}: {len(doc)} pages, {os.path.getsize(txt)} bytes")
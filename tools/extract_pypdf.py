#!/usr/bin/env python3
"""Extract text from a PDF with pypdf (fallback when cache_text.py fails)."""
import sys
from pypdf import PdfReader

def main():
    src, dst = sys.argv[1], sys.argv[2]
    reader = PdfReader(src)
    parts = []
    for i, page in enumerate(reader.pages):
        try:
            parts.append(page.extract_text() or "")
        except Exception as e:
            parts.append(f"[page {i+1} error: {e}]")
    text = "\n\n".join(parts)
    with open(dst, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"pages={len(reader.pages)} chars={len(text)}")

if __name__ == "__main__":
    main()
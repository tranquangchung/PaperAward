#!/usr/bin/env python3
"""Extract text from a PDF into a .txt file. Usage: python3 tools/pdf2txt.py in.pdf out.txt"""
import sys
from pypdf import PdfReader

def main():
    src, dst = sys.argv[1], sys.argv[2]
    reader = PdfReader(src)
    parts = []
    for i, page in enumerate(reader.pages):
        parts.append(f"--- PAGE {i+1} ---")
        parts.append(page.extract_text() or "")
    with open(dst, "w", encoding="utf-8") as f:
        f.write("\n".join(parts))
    print(f"wrote {dst} from {len(reader.pages)} pages")

if __name__ == "__main__":
    main()
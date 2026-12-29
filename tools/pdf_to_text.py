#!/usr/bin/env python3
"""Extract text from a PDF with pypdf, one word per line.

Usage: python3 tools/pdf_to_text.py <in.pdf> <out.txt>
"""
import sys

from pypdf import PdfReader


def main() -> None:
    src, dst = sys.argv[1], sys.argv[2]
    reader = PdfReader(src)
    lines = []
    for page in reader.pages:
        text = page.extract_text() or ""
        for line in text.splitlines():
            lines.append(line)
    with open(dst, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + "\n")
    print(f"pages={len(reader.pages)} lines={len(lines)}")


if __name__ == "__main__":
    main()
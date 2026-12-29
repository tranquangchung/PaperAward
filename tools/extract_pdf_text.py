#!/usr/bin/env python3
"""Extract text from a PDF to a .txt file (never overwrites existing files).

Usage: python3 tools/extract_pdf_text.py <input.pdf> <output.txt>
"""
import os
import sys


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: extract_pdf_text.py <in.pdf> <out.txt>", file=sys.stderr)
        return 2
    src, dst = sys.argv[1], sys.argv[2]
    if os.path.exists(dst):
        print(f"refusing to overwrite existing {dst}", file=sys.stderr)
        return 1
    import fitz  # pymupdf

    doc = fitz.open(src)
    parts = []
    for i, page in enumerate(doc):
        parts.append(f"\n=== PAGE {i + 1} ===\n")
        parts.append(page.get_text())
    doc.close()
    with open(dst, "w", encoding="utf-8") as fh:
        fh.write("".join(parts))
    print(f"wrote {dst}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
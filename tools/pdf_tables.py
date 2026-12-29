#!/usr/bin/env python3
"""Extract tables from a PDF using pymupdf find_tables.

Usage: python3 tools/pdf_tables.py <in.pdf> [page_no 1-based]
Prints each detected table as a row-per-line grid.
"""
import sys
import fitz


def main():
    if len(sys.argv) < 2:
        print("usage: pdf_tables.py <pdf> [page]")
        sys.exit(1)
    path = sys.argv[1]
    only = int(sys.argv[2]) if len(sys.argv) > 2 else None
    doc = fitz.open(path)
    for pno in range(doc.page_count):
        if only is not None and pno + 1 != only:
            continue
        page = doc[pno]
        tabs = page.find_tables()
        if not tabs.tables:
            continue
        print(f"=== page {pno + 1}: {len(tabs.tables)} table(s) ===")
        for ti, tab in enumerate(tabs.tables):
            print(f"--- table {ti + 1} ---")
            for row in tab.extract():
                cells = ["" if c is None else str(c).replace("\n", " ").strip()
                         for c in row]
                print(" | ".join(cells))


if __name__ == "__main__":
    main()
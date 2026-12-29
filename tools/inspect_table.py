#!/usr/bin/env python3
"""Dump words with coordinates from a PDF page region, to verify table column layout.
Usage: python3 tools/inspect_table.py <pdf> <page(0-based)> [y0] [y1]
"""
import sys
import fitz

pdf, page_no = sys.argv[1], int(sys.argv[2])
y0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
y1 = float(sys.argv[4]) if len(sys.argv) > 4 else 1e9

doc = fitz.open(pdf)
page = doc[page_no]
words = page.get_text("words")
rows = {}
for x0, y_0, x1, y1_, w, *_ in words:
    if y_0 < y0 or y_0 > y1:
        continue
    key = round(y_0 / 4) * 4  # bucket by ~4pt lines
    rows.setdefault(key, []).append((x0, w))
for k in sorted(rows):
    line = "  ".join(f"[{x:6.1f}]{w}" for x, w in sorted(rows[k]))
    print(f"y={k:5d}  {line}")
#!/usr/bin/env python3
"""Strip an arXiv HTML page to plain text for GT verification.
Usage: python3 -I tools/html2gt.py <in.html> <out.txt>"""
import re, sys, html

src, dst = sys.argv[1], sys.argv[2]
t = open(src, encoding="utf-8", errors="replace").read()
t = re.sub(r"<(script|style|head)\b.*?</\1>", " ", t, flags=re.S | re.I)
t = re.sub(r"<br\s*/?>", "\n", t, flags=re.I)
t = re.sub(r"</(p|div|li|tr|h1|h2|h3|h4|h5|h6|section|figcaption|table)>", "\n", t, flags=re.I)
t = re.sub(r"<td[^>]*>", " | ", t, flags=re.I)
t = re.sub(r"<[^>]+>", "", t)
t = html.unescape(t)
t = t.replace("\x00", "")
lines = [re.sub(r"[ \t]+", " ", l).strip() for l in t.splitlines()]
out, blank = [], 0
for l in lines:
    if not l:
        blank += 1
        if blank > 1:
            continue
    else:
        blank = 0
    out.append(l)
open(dst, "w", encoding="utf-8").write("\n".join(out) + "\n")
print(f"lines: {len(out)}")
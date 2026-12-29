#!/usr/bin/env python3
"""Scan a JSON paper file line-by-line for invalid JSON escapes and report."""
import re
import sys

path = sys.argv[1]
lo = int(sys.argv[2]) if len(sys.argv) > 2 else 1
bad_re = re.compile(r'\\[^"\\/bfnrtu]')
lines = open(path, encoding="utf-8").read().split("\n")
total = 0
for i, ln in enumerate(lines, start=1):
    if i < lo:
        continue
    hits = bad_re.findall(ln)
    if hits:
        total += len(hits)
        print(i, len(hits), "".join(hits)[:12])
print("TOTAL_BAD", total)
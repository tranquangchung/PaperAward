#!/usr/bin/env python3
"""Print line-numbered matches for several fixed patterns in a text file."""
import sys

path = sys.argv[1]
patterns = sys.argv[2:]
MAX = 4

with open(path, encoding="utf-8", errors="replace") as f:
    lines = f.readlines()

for pat in patterns:
    p = pat.lower()
    hits = 0
    for i, line in enumerate(lines, 1):
        if p in line.lower():
            print(f"[{pat}] {i}: {line.strip()[:230]}")
            hits += 1
            if hits >= MAX:
                break
    if hits == 0:
        print(f"[{pat}] NO MATCH")
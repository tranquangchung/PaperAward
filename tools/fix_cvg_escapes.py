#!/usr/bin/env python3
"""Halve raw backslash runs (>=4) on known broken lines of cvg-acl2013.json.

EQ1-EQ6 in key_equations were double-escaped (\\\\theta etc). Prose lines 35/47
are correctly escaped and must NOT be touched. Target raw lines (1-indexed):
177, 212, 239, 262, 285, 308.
"""
import json
import re
import sys

PATH = "data/papers/nlp/cvg-acl2013.json"
TARGETS = {177, 212, 239, 262, 285, 308}

with open(PATH, encoding="utf-8") as f:
    lines = f.readlines()

changed = 0
for ln in sorted(TARGETS):
    line = lines[ln - 1]
    assert "latex" in line, f"line {ln} is not a latex field: {line[:80]!r}"
    runs = [m for m in re.finditer(r"\\{4,}", line)]
    if not runs:
        print(f"line {ln}: no backslash runs >=4, skipping")
        continue
    new = re.sub(r"\\{4,}", lambda m: "\\" * (len(m.group()) // 2), line)
    lines[ln - 1] = new
    changed += 1
    print(f"line {ln}: fixed {len(runs)} run(s)")

if changed:
    with open(PATH, "w", encoding="utf-8") as f:
        f.writelines(lines)

# Re-verify: decode JSON, dump repr of EQ1..EQ6 latex
d = json.load(open(PATH, encoding="utf-8"))
for i, eq in enumerate(d["key_equations"][1:7], start=1):
    print(f"EQ{i} repr:", repr(eq["latex"][:90]))
print("OK" if changed else "NO CHANGES")
sys.exit(0)
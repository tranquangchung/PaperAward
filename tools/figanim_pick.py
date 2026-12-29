#!/usr/bin/env python3
"""Pick the top figure_anim candidate without a 90s full scan.

Reads the cached candidate list (.cache/figanim/cands.json, sorted most-cited
first) and re-checks each candidate live: no claim dir, file exists, not edited
in the last 3 hours, no figure_anim yet. Prints "<pid> <filepath>" or NONE.
"""
import json
import os
import sys
import time

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)

cands = json.load(open(".cache/figanim/cands.json"))["cands"]
claims = os.listdir(".claims") if os.path.isdir(".claims") else []
now = time.time()

for _neg, pid, path in cands:
    if any(pid in c and c.startswith("figanim-") for c in claims):
        continue
    if not os.path.exists(path):
        continue
    if now - os.path.getmtime(path) < 3 * 3600:
        continue
    try:
        d = json.load(open(path))
    except Exception:
        continue  # mid-write by a peer
    if isinstance(d, dict) and "figure_anim" in d:
        continue
    figs = d.get("paper_figures") if isinstance(d, dict) else None
    if not figs:
        continue
    print(pid, path)
    sys.exit(0)

print("NONE")
#!/usr/bin/env python3
"""Scan data/papers/*/*.json for papers missing figure_anim (fast text scan).

Prints FREE candidates (non-empty paper_figures, no figure_anim, no peer claim)
then CLAIMED / PEER-HOLD lines. Run in background: timeout 570 python3 -I tools/scan_figanim_queue.py
"""
import glob
import os
import re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

cands = []
for p in sorted(glob.glob("data/papers/*/*.json")):
    b = os.path.basename(p)
    if b == "index.json":
        continue
    try:
        txt = open(p, encoding="utf-8", errors="replace").read()
    except OSError:
        continue
    if '"figure_anim"' in txt:
        continue
    if '"paper_figures"' not in txt:
        continue
    if re.search(r'"paper_figures":\s*\[\s*\]', txt):
        continue
    m = re.search(r'"id":\s*"([^"]+)"', txt)
    pid = m.group(1) if m else b[:-5]
    cands.append((pid, p))

print("cands:", len(cands))
free = []
for pid, p in cands:
    ad = f".claims/figanim-{pid}"
    if os.path.isdir(ad):
        files = os.listdir(ad)
        print("CLAIMED", pid, files, flush=True)
        continue
    if os.path.isdir(f".claims/fig-{pid}"):
        print("PEER-HOLD", pid, flush=True)
        continue
    free.append((pid, p))

print("FREE:", len(free), flush=True)
for f in free:
    print(f, flush=True)
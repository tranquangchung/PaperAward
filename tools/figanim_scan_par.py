#!/usr/bin/env python3
"""Parallel version of figanim_next_fast.py — same logic, threaded file reads."""
import glob, json, os, time
from concurrent.futures import ThreadPoolExecutor

now = time.time()
cites = {}
try:
    cites = {k: (v or {}).get("count") or 0 for k, v in json.load(open("data/citations.json")).items()}
except Exception:
    pass

files = glob.glob("data/papers/*/*.json")
claims_dirs = set(glob.glob(".claims/*"))


def check(f):
    pid = os.path.basename(f)[:-5]
    if f".claims/figanim-{pid}" in claims_dirs:
        return None
    try:
        st = os.stat(f)
    except OSError:
        return None
    if now - st.st_mtime < 3 * 3600:
        return None
    try:
        with open(f, encoding="utf-8") as fh:
            d = json.load(fh)
    except Exception:
        return None
    if d.get("figure_anim") or not d.get("paper_figures"):
        return None
    for c in claims_dirs:
        b = os.path.basename(c)
        if b.startswith("review-") or pid not in b:
            continue
        if not os.path.exists(os.path.join(c, "status")):
            return None
    return pid


cands = []
with ThreadPoolExecutor(max_workers=24) as ex:
    for pid in ex.map(check, files):
        if pid:
            cands.append((-(cites.get(pid) or 0), pid))
cands.sort()
print(cands[0][1] if cands else "NONE")
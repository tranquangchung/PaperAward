#!/usr/bin/env python3
"""Fast atomic clone of figanim.py cmd_next: picks the top SAFE candidate and
mkdir's its claim in the same process, so no peer can race the scan->claim gap.
Prints "CLAIMED <pid>" on success, "NONE" when the queue is empty. Same skip
rules as cmd_next: exact figanim-<pid> dir, 3h-fresh mtime, any open claim dir
containing pid, and figure_anim already present."""
import glob
import json
import os
import sys
import time

now = time.time()
cache = ".cache/figanim/cands.json"
cands = None
try:
    c = json.load(open(cache))
    if now - c["t"] < 600:
        cands = c["cands"]
except Exception:
    pass
if cands is None:
    cites = {}
    try:
        cites = {k: (v or {}).get("count") or 0
                 for k, v in json.load(open("data/citations.json")).items()}
    except Exception:
        pass
    cands = []
    for f in glob.glob("data/papers/*/*.json"):
        try:
            d = json.load(open(f, encoding="utf-8"))
        except Exception:
            continue
        if d.get("figure_anim") or not d.get("paper_figures"):
            continue
        pid = os.path.basename(f)[:-5]
        cands.append([-(cites.get(pid) or 0), pid, f])
    cands.sort()
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    json.dump({"t": now, "cands": cands}, open(cache + ".tmp", "w"))
    os.replace(cache + ".tmp", cache)

names = set(os.listdir(".claims"))
for _, pid, f in cands:
    if f"figanim-{pid}" in names or not os.path.exists(f):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    if any(pid in c and not os.path.exists(f".claims/{c}/status") for c in names):
        continue
    try:
        if json.load(open(f, encoding="utf-8")).get("figure_anim"):
            continue
    except Exception:
        continue
    try:
        os.mkdir(f".claims/figanim-{pid}")
    except FileExistsError:
        continue  # peer got there first; try the next candidate
    print(f"CLAIMED {pid}")
    sys.exit(0)
print("NONE")
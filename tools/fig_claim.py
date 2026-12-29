#!/usr/bin/env python3
"""Fast claim: pick the first figanim candidate from the 10-min cache
(.cache/figanim/cands.json) that no worker holds, and mkdir the claim dir.
Same filters as tools/figanim.py cmd_next, minus the slow paper rescan.
Prints "CLAIMED <pid>" on success, "NONE" if nothing is free, "NOCACHE" if
the candidate cache is missing (run `figanim.py next` to build it)."""
import json, os, sys, time

cache = ".cache/figanim/cands.json"
try:
    c = json.load(open(cache))
    cands = c["cands"]
except Exception:
    print("NOCACHE")
    sys.exit(0)

now = time.time()
try:
    names = set(os.listdir(".claims"))
except Exception:
    names = set()

for _, pid, f in cands:
    if f"figanim-{pid}" in names or not os.path.exists(f):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    if any(pid in nm and not os.path.exists(f".claims/{nm}/status") for nm in names):
        continue
    try:
        if json.load(open(f, encoding="utf-8")).get("figure_anim"):
            continue
    except Exception:
        continue
    try:
        os.mkdir(f".claims/figanim-{pid}")
    except FileExistsError:
        continue
    print(f"CLAIMED {pid}")
    sys.exit(0)

print("NONE")
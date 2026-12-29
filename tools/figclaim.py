#!/usr/bin/env python3
"""Atomically claim the first available figanim candidate from the cache."""
import json, os, glob, time

cache = json.load(open(".cache/figanim/cands.json"))
cands = cache["cands"]
names = set(os.listdir(".claims"))
now = time.time()
for _, pid, f in cands:
    if f"figanim-{pid}" in names or not os.path.exists(f):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    if any(pid in c and not os.path.exists(f".claims/{c}/status") for c in names):
        continue
    try:
        os.mkdir(f".claims/figanim-{pid}")
    except FileExistsError:
        continue
    print(pid)
    break
else:
    print("NONE")
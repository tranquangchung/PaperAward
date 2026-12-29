#!/usr/bin/env python3
"""Fast equivalent of `figanim.py next` in one process (no per-paper subprocess)."""
import glob, json, os, time
now = time.time()
cites = {}
try:
    cites = {k: (v or {}).get("count") or 0 for k, v in json.load(open("data/citations.json")).items()}
except Exception:
    pass
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.isdir(f".claims/figanim-{pid}"):
        continue
    try:
        d = json.load(open(f, encoding="utf-8"))
    except Exception:
        continue
    if d.get("figure_anim") or not d.get("paper_figures"):
        continue
    # replicate safe(): UNSAFE if modified <3h (unless Claude's own review claim), invalid JSON, open Qwen claim
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    has_open = False
    for c in glob.glob(f".claims/*{pid}*"):
        b = os.path.basename(c)
        if b.startswith("review-"):
            continue
        if not os.path.exists(os.path.join(c, "status")):
            has_open = True
            break
    if has_open:
        continue
    cands.append((-(cites.get(pid) or 0), pid))
cands.sort()
print(cands[0][1] if cands else "NONE")
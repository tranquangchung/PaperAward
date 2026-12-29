#!/usr/bin/env python3
"""List top figanim candidates with claim status (no side effects)."""
import json, os, time, sys

cache = ".cache/figanim/cands.json"
now = time.time()
try:
    cands = json.load(open(cache))["cands"]
except Exception:
    print("no cache; run tools/figanim.py next once"); sys.exit(0)

names = set(os.listdir(".claims"))
shown = 0
for _, pid, f in cands:
    st = []
    if f"figanim-{pid}" in names: st.append("figanim-claim")
    try:
        age_h = (now - os.path.getmtime(f)) / 3600
        if age_h < 3: st.append(f"fresh({age_h:.1f}h)")
    except Exception:
        st.append("missing-file")
    for c in names:
        if pid in c and not os.path.exists(f".claims/{c}/status"):
            st.append(f"active:{c}")
    try:
        if json.load(open(f, encoding="utf-8")).get("figure_anim"):
            st.append("HAS-anim")
    except Exception:
        pass
    free = not st
    print(("FREE " if free else "     ") + f"{pid}  cites={- _}  {' '.join(st)}")
    shown += 1
    if shown >= int(sys.argv[1]) if len(sys.argv) > 1 else shown >= 15:
        break
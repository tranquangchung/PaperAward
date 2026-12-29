#!/usr/bin/env bash
# Scan for figure_anim candidates (most cited first), claim the first one still free.
# Prints the claimed paper id. Requires tools/figanim_next_fast.py (prints top ids).
cd "$(dirname "$0")/.." || exit 1
python3 - <<'EOF'
import glob, json, os, time
now = time.time()
try:
    cites = {k: (v or {}).get("count") or 0 for k, v in json.load(open("data/citations.json")).items()}
except Exception:
    cites = {}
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
for _, pid in cands[:25]:
    try:
        os.mkdir(f".claims/figanim-{pid}")
        print(pid)
        break
    except FileExistsError:
        continue
else:
    print("NONE")
EOF
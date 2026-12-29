#!/usr/bin/env python3
"""One-shot: list top figanim candidates (no per-paper subprocess, claims loaded once)."""
import glob, json, os, time

now = time.time()
cites = {}
try:
    cites = {k: (v or {}).get("count") or 0 for k, v in json.load(open("data/citations.json")).items()}
except Exception:
    pass

claim_dirs = os.listdir(".claims")
open_claims = set()
for b in claim_dirs:
    if b.startswith("review-"):
        continue
    if not os.path.exists(os.path.join(".claims", b, "status")):
        open_claims.add(b)

cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if f"figanim-{pid}" in open_claims:
        continue
    try:
        st = os.stat(f)
    except OSError:
        continue
    if now - st.st_mtime < 3 * 3600:
        continue
    try:
        d = json.load(open(f, encoding="utf-8"))
    except Exception:
        continue
    if d.get("figure_anim") or not d.get("paper_figures"):
        continue
    # any other open claim mentioning this pid (except review-*) blocks it
    blocked = any(pid in b and not b.startswith("review-") for b in open_claims)
    if blocked:
        continue
    cands.append((-(cites.get(pid) or 0), pid))

cands.sort()
for n, pid in cands[:12]:
    print(pid)
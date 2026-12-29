#!/usr/bin/env python3
"""Fast pick: oldest paper JSON with no review log and no review- claim (single pass)."""
import glob, json, os, sys, time
now = time.time()
claims = os.listdir(".claims")
review_claims = set(c for c in claims if c.startswith("review-"))
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or f"review-{pid}" in review_claims:
        continue
    try:
        if now - os.path.getmtime(f) < 3 * 3600:
            continue
        json.load(open(f))
    except Exception:
        continue
    cands.append((os.path.getmtime(f), f))
cands.sort()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
for _, f in cands[:n]:
    print(f)
if not cands:
    print("NONE")
#!/usr/bin/env python3
"""Same candidates as claude_review_next.py but prints the top N oldest (mtime order)."""
import glob, json, os, sys, time
now = time.time()
_claims_cache = os.listdir(".claims")
def open_claim(pid):
    for c in _claims_cache:
        if pid not in c or c.startswith("review-"): continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    if now - os.path.getmtime(f) < 3 * 3600: continue
    try: json.load(open(f))
    except Exception: continue
    if open_claim(pid): continue
    cands.append((os.path.getmtime(f), f))
cands.sort()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 8
for m, f in cands[:n]:
    print(f)
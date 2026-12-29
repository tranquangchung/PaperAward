#!/usr/bin/env python3
"""Mirror fast_review_next.py candidate selection but print ALL candidates (oldest mtime first)."""
import glob, json, os, time
now = time.time()
claims = os.listdir(".claims")
open_claims = []
for c in claims:
    if c.startswith("review-"):
        continue
    if not os.path.exists(os.path.join(".claims", c, "status")):
        open_claims.append(c)

def has_open_claim(pid):
    for c in open_claims:
        if pid in c:
            return c
    return None

def mine_claim(pid):
    d = f".claims/review-{pid}"
    return os.path.isdir(d) and not os.path.exists(os.path.join(d, "status"))

def safe(f):
    pid = os.path.basename(f)[:-5]
    mine = mine_claim(pid)
    if not mine and now - os.path.getmtime(f) < 3 * 3600:
        return True if not mine else False
    try:
        json.load(open(f))
    except Exception:
        return False
    if has_open_claim(pid):
        return False
    return True

cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or mine_claim(pid):
        continue
    if safe(f):
        cands.append((os.path.getmtime(f), f))
cands.sort()
for mtime, f in cands:
    print(time.strftime("%Y-%m-%d %H:%M", time.gmtime(mtime)), f)
print(f"# total: {len(cands)}")
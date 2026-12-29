#!/usr/bin/env python3
"""List next unreviewed paper candidates the same way claude_review_next.py picks them."""
import glob, json, os, sys, time
now = time.time()
_claims_cache = os.listdir(".claims")
def open_claim(pid):
    for c in _claims_cache:
        if pid not in c or c.startswith("review-"): continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None
def safe(f):
    pid = os.path.basename(f)[:-5]
    mine = os.path.isdir(f".claims/review-{pid}") and not os.path.exists(f".claims/review-{pid}/status")
    if not mine and now - os.path.getmtime(f) < 3 * 3600: return "modified <3h ago"
    try: json.load(open(f))
    except Exception: return "invalid JSON (writer in progress?)"
    c = open_claim(pid)
    if c: return f"open claim {c}"
    return None
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    if not safe(f): cands.append((os.path.getmtime(f), f))
cands.sort()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 5
for mtime, f in cands[:n]:
    print(time.strftime("%Y-%m-%d %H:%M", time.gmtime(mtime)), f)
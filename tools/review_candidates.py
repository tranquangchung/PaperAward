#!/usr/bin/env python3
"""Print top-N review candidates (same order as claude_review_next.py) so a
reviewer can race-claim instead of waiting for a slow full scan. Read-only."""
import glob, json, os, sys, time
now = time.time()
_claims_cache = os.listdir(".claims")
def open_claim(pid):
    for c in _claims_cache:
        if pid not in c or c.startswith("review-"): continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None
def unsafe(f):
    pid = os.path.basename(f)[:-5]
    mine = os.path.isdir(f".claims/review-{pid}") and not os.path.exists(f".claims/review-{pid}/status")
    if not mine and now - os.path.getmtime(f) < 3 * 3600: return "modified <3h ago"
    try: json.load(open(f))
    except Exception: return "invalid JSON"
    c = open_claim(pid)
    return f"open claim {c}" if c else None
n = int(sys.argv[1]) if len(sys.argv) > 1 else 15
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    if not unsafe(f): cands.append((os.path.getmtime(f), f))
cands.sort()
for mtime, f in cands[:n]:
    print(time.strftime("%Y-%m-%d %H:%M", time.gmtime(mtime)), f)
#!/usr/bin/env python3
"""Fast replica of tools/claude_review_next.py selection: print oldest-unreviewed
candidate paper JSONs (no review log, no review claim, not modified <3h, valid JSON,
no open non-review claim). Usage: review_next_fast.py [N]"""
import glob, json, os, sys, time

now = time.time()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
claims = os.listdir(".claims")

def open_claim(pid):
    for c in claims:
        if pid not in c or c.startswith("review-"):
            continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None

out = []
for f in sorted(glob.glob("data/papers/*/*.json")):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        continue
    if os.path.isdir(f".claims/review-{pid}"):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    try:
        json.load(open(f))
    except Exception:
        continue
    if open_claim(pid):
        continue
    out.append((os.path.getmtime(f), f))

out.sort()
for _, f in out[:n]:
    print(f)
#!/usr/bin/env python3
"""Fast candidate list for the reviewer loop: same filter as claude_review_next.py
minus the slow per-file json.load. Prints up to N paths (oldest mtime first)."""
import glob, os, sys, time
now = time.time()
claims = os.listdir(".claims")
review_claims = {c[len("review-"):] for c in claims if c.startswith("review-")}
out = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or pid in review_claims: continue
    if now - os.path.getmtime(f) < 3 * 3600: continue
    open_claim = None
    for c in claims:
        if c.startswith("review-"): continue
        if pid in c and not os.path.exists(os.path.join(".claims", c, "status")):
            open_claim = c; break
    if open_claim: continue
    out.append((os.path.getmtime(f), f))
out.sort()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
for _, f in out[:n]: print(f)
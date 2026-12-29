#!/usr/bin/env python3
"""Show why unreviewed papers are blocked (diagnostic)."""
import glob, json, os, time
now = time.time()
_claims_cache = os.listdir(".claims")
def open_claim(pid):
    for c in _claims_cache:
        if pid not in c or c.startswith("review-"): continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None
reasons = {}
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        r = "modified<3h"
    else:
        try:
            json.load(open(f))
            c = open_claim(pid)
            r = f"open-claim" if c else "SAFE"
        except Exception:
            r = "invalid-json"
    reasons.setdefault(r, []).append(f)
for r, files in sorted(reasons.items(), key=lambda kv: -len(kv[1])):
    print(r, len(files))
    if r == "SAFE":
        for f in files[:10]:
            print("   ", f)
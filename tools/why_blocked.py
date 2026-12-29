#!/usr/bin/env python3
"""Why are unreviewed papers not listed as candidates? Bucket by exclusion reason."""
import glob, json, os, time
now = time.time()
reasons = {}
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"): continue
    if os.path.isdir(f".claims/review-{pid}"):
        has_status = os.path.exists(f".claims/review-{pid}/status")
        reasons.setdefault("review-claim" + (" (DONE)" if has_status else " (open)"), []).append(pid)
        continue
    age_h = (now - os.path.getmtime(f)) / 3600
    if age_h < 3:
        reasons.setdefault("modified <3h", []).append(pid)
        continue
    try:
        json.load(open(f))
    except Exception:
        reasons.setdefault("invalid JSON", []).append(pid)
        continue
    # open audit-style claim (non review-*)
    blocked = False
    for c in os.listdir(".claims"):
        if pid in c and not c.startswith("review-") and not os.path.exists(os.path.join(".claims", c, "status")):
            reasons.setdefault(f"open claim {c}", []).append(pid)
            blocked = True
            break
    if not blocked:
        reasons.setdefault("SAFE (should be listed)", []).append(pid)
for r in sorted(reasons):
    print(f"{r}: {len(reasons[r])}")
    print("  " + ", ".join(sorted(reasons[r])[:12]))
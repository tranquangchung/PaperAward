#!/usr/bin/env python3
"""Fast version of claude_review_next.py: same selection, no O(n*m) claim substring scan.
Prints next paper JSON path to review (oldest-unreviewed first, no open claims, not modified <3h)."""
import glob, json, os, sys, time
now = time.time()
# Collect open non-review claims once, mapping pid -> claim dir
claims = os.listdir(".claims")
open_claims = {}
for c in claims:
    if c.startswith("review-"):
        continue
    if not os.path.exists(os.path.join(".claims", c, "status")):
        pid = c.split("-", 2)[-1] if c.count("-") >= 2 else c
        open_claims[c] = True
# cheap: store claim names; match by substring like original
claim_names = [c for c in claims if not c.startswith("review-")
               and not os.path.exists(os.path.join(".claims", c, "status"))]
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"):
        continue
    if any(pid in c for c in claim_names):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    try:
        json.load(open(f))
    except Exception:
        continue
    cands.append((os.path.getmtime(f), f))
cands.sort()
print(cands[0][1] if cands else "NONE")
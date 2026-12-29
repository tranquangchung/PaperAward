#!/usr/bin/env python3
"""Fast review picker: claim the oldest unreviewed/unclaimed paper in seconds.
Replicates tools/claude_review_next.py checks (no review log, no review-<pid> dir,
no open non-review claim, not modified <3h, valid JSON) but defers the expensive
json.load to only the candidates it actually tries, and claims atomically with mkdir."""
import glob, json, os, sys, time
now = time.time()
def open_claim(pid, claims):
    for c in claims:
        if pid not in c or c.startswith("review-"): continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return c
    return None
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    m = os.path.getmtime(f)
    if now - m < 3 * 3600: continue
    cands.append((m, f))
cands.sort()
for m, f in cands[:40]:
    pid = os.path.basename(f)[:-5]
    claims = os.listdir(".claims")
    if open_claim(pid, claims): continue
    try: json.load(open(f))
    except Exception: continue
    try:
        os.mkdir(f".claims/review-{pid}")
    except FileExistsError:
        continue
    claims = os.listdir(".claims")  # re-check: a claim may have appeared while racing
    oc = open_claim(pid, claims)
    if oc:
        os.rmdir(f".claims/review-{pid}")  # my own empty claim dir; release it
        continue
    print(f)
    sys.exit(0)
print("NONE")
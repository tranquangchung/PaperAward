#!/usr/bin/env python3
"""Like claude_review_next.py but restricted to data/papers/vision/ and data/papers/ml/."""
import glob, json, os, sys, time
now = time.time()
_claims_cache = None
def open_claim(pid):
    global _claims_cache
    if _claims_cache is None:
        _claims_cache = os.listdir(".claims")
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
for f in glob.glob("data/papers/vision/*.json") + glob.glob("data/papers/ml/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    if not safe(f): cands.append((os.path.getmtime(f), f))
cands.sort()
print(cands[0][1] if cands else "NONE")
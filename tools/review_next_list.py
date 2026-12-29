#!/usr/bin/env python3
"""Like claude_review_next.py but prints up to N candidates (oldest mtime first).
Same safety logic; read-only. Usage: python3 tools/review_next_list.py [n]"""
import glob, json, os, sys, time
now = time.time()
N = int(sys.argv[1]) if len(sys.argv) > 1 else 20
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
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    if not safe(f): cands.append((os.path.getmtime(f), f))
cands.sort()
for m, f in cands[:N]:
    print(f)
if not cands: print("NONE")
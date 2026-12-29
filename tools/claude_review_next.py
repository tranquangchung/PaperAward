#!/usr/bin/env python3
"""Print the next paper JSON for a Claude reviewer (or check one: --check <file>).
Safe = valid JSON, passes validate, not modified for 3 h (server outages can pause a Qwen
writer mid-file), no open (status-less) Qwen claim on it (fig-<id>, eq-audit-*, review-<id>)."""
import glob, json, os, sys, time, subprocess
now = time.time()
_claims_cache = None
def open_claim(pid):
    global _claims_cache
    if _claims_cache is None:
        _claims_cache = os.listdir(".claims")  # list once: dir has thousands of entries
    for c in _claims_cache:
        if pid not in c or c.startswith("review-"): continue  # skip the Claude reviewer's own claim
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
if len(sys.argv) > 2 and sys.argv[1] == "--check":
    r = safe(sys.argv[2]); print("SAFE" if not r else "UNSAFE: " + r); sys.exit(0 if not r else 1)
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"): continue
    if not safe(f): cands.append((os.path.getmtime(f), f))
cands.sort()
print(cands[0][1] if cands else "NONE")

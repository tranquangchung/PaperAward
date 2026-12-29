#!/usr/bin/env python3
"""Claim next unreviewed paper, sliding past peer holds (peer keeps winning the
head-of-queue race). Same selection logic as claude_review_next.py, but tries
the N oldest candidates in one fast pass instead of only the head."""
import glob, json, os, sys, time
now = time.time()
_claims = os.listdir(".claims")
def open_claim(pid):
    for c in _claims:
        if pid not in c or c.startswith("review-"): continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"): continue
    if os.path.isdir(f".claims/review-{pid}"): continue
    m = os.path.getmtime(f)
    if now - m < 3 * 3600: continue
    try: json.load(open(f))
    except Exception: continue
    if open_claim(pid): continue
    cands.append((m, f))
cands.sort()
for m, f in cands[:40]:
    pid = os.path.basename(f)[:-5]
    try:
        os.mkdir(f".claims/review-{pid}")
        print("CLAIMED", f)
        sys.exit(0)
    except FileExistsError:
        st = f".claims/review-{pid}/status"
        print(("CLOSED" if os.path.exists(st) else "HELD"), f)
    except OSError as e:
        print("ERROR", f, e)
print("NONE_AVAILABLE candidates_seen=", len(cands))
sys.exit(1)
#!/usr/bin/env python3
"""Atomic scan+claim for the Claude quality reviewer.

Same candidate logic as claude_review_next.py, but mkdirs the claim dir for the
top candidate in the SAME process, so there is no scan->claim race window with
parallel reviewer sessions. Prints the claimed paper JSON path (or NONE)."""
import glob, json, os, sys, time

now = time.time()
_claims_cache = None


def open_claim(pid):
    global _claims_cache
    if _claims_cache is None:
        _claims_cache = os.listdir(".claims")  # list once: dir has thousands of entries
    for c in _claims_cache:
        if pid not in c or c.startswith("review-"):
            continue  # skip the Claude reviewer's own claim
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None


def safe(f):
    pid = os.path.basename(f)[:-5]
    mine = os.path.isdir(f".claims/review-{pid}") and not os.path.exists(f".claims/review-{pid}/status")
    if not mine and now - os.path.getmtime(f) < 3 * 3600:
        return False  # server outages can pause a Qwen writer mid-file
    try:
        json.load(open(f))
    except Exception:
        return False  # invalid JSON (writer in progress?)
    return open_claim(pid) is None


cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f".claims/review-{pid}"):
        continue
    if safe(f):
        cands.append((os.path.getmtime(f), f))
cands.sort()
if not cands:
    print("NONE")
    sys.exit(0)
for _, f in cands:
    pid = os.path.basename(f)[:-5]
    try:
        os.mkdir(f".claims/review-{pid}")
    except FileExistsError:
        continue
    print(f)
    break
else:
    print("NONE")
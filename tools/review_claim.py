#!/usr/bin/env python3
"""Atomically claim the oldest unreviewed paper for Claude review.

Same safety rules as tools/claude_review_next.py (skip reviewed, skip claimed,
skip modified <3h ago, skip invalid JSON, skip open Qwen claims), but instead of
caching .claims once and taking ~5 min to scan everything, it checks candidates
in mtime order and claims the first safe one with an atomic os.mkdir - so a
concurrent reviewer can never win a paper that this script is about to claim.
Usage: python3 tools/review_claim.py   -> prints the claimed paper JSON path."""
import glob, json, os, sys, time

now = time.time()
claims = os.listdir(".claims")  # one snapshot; mkdir below is the real race guard

def open_qwen_claim(pid):
    for c in claims:
        if pid not in c or c.startswith("review-"): continue  # own claims don't count
        if not os.path.exists(os.path.join(".claims", c, "status")):
            return os.path.join(".claims", c)
    return None

cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"): continue
    if os.path.exists(f".claims/review-{pid}"): continue
    cands.append((os.path.getmtime(f), f))
cands.sort()

for mtime, f in cands:
    if now - mtime < 3 * 3600: break  # sorted: everything after is also fresh
    try:
        json.load(open(f, encoding="utf-8"))
    except Exception:
        continue  # invalid JSON (writer in progress?)
    pid = os.path.basename(f)[:-5]
    c = open_qwen_claim(pid)
    if c:
        continue  # open Qwen claim (fig-<id>, eq-audit-*)
    try:
        os.mkdir(f".claims/review-{pid}")  # atomic claim
    except FileExistsError:
        continue  # concurrent reviewer got it first - next candidate
    print(f)
    sys.exit(0)

print("NONE")
sys.exit(1)
#!/usr/bin/env python3
"""Race-free picker for the Claude reviewer: lists unreviewed papers (oldest mtime first),
skipping files modified <3h ago, invalid JSON, open Qwen claims, and any review-* claim,
then atomically mkdir's .claims/review-<id> for the first one not already taken.
Usage: python3 tools/claude_review_pick.py [--list]  (--list = just print, no claim)"""
import glob, json, os, sys, time
now = time.time()
claims = set(os.listdir(".claims"))
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"): continue
    if f".claims/review-{pid}" in claims: continue
    if now - os.path.getmtime(f) < 3 * 3600: continue
    try: json.load(open(f))
    except Exception: continue
    blocked = any(pid in c and not c.startswith("review-")
                  and not os.path.exists(os.path.join(".claims", c, "status"))
                  for c in claims)
    if blocked: continue
    cands.append((os.path.getmtime(f), f))
cands.sort()
if len(sys.argv) > 1 and sys.argv[1] == "--list":
    for _, f in cands[:10]: print(f)
    sys.exit(0)
for _, f in cands:
    pid = os.path.basename(f)[:-5]
    try:
        os.mkdir(f".claims/review-{pid}")
    except FileExistsError:
        continue
    print(f)
    sys.exit(0)
print("NONE")
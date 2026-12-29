#!/usr/bin/env python3
"""List oldest unreviewed papers that have NO open claim of any kind.
Usage: python3 tools/claude_scan_free.py [N]  (default 20)"""
import glob, os, sys, time

now = time.time()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 20
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        continue
    if os.path.isdir(f".claims/review-{pid}"):
        continue
    if os.path.isdir(f".claims/{pid}"):
        continue
    mt = os.path.getmtime(f)
    if now - mt < 3 * 3600:
        continue
    cands.append((mt, f))
cands.sort()
for mt, f in cands[:n]:
    print(f)
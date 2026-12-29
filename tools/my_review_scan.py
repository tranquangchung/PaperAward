#!/usr/bin/env python3
"""Fast candidate scan for Claude reviewer: oldest-unreviewed papers, minimal filtering.
Prints up to 5 candidate paths; verify with tools/claude_review_next.py --check <file>."""
import glob, os, time
now = time.time()
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        continue
    if os.path.isdir(f".claims/review-{pid}"):
        continue
    mt = os.path.getmtime(f)
    if now - mt < 3 * 3600:
        continue
    cands.append((mt, f))
cands.sort()
for mt, f in cands[:5]:
    print(f)
#!/usr/bin/env python3
"""Fast candidate list for the Claude reviewer: oldest first, skipping reviewed/claimed/recent files."""
import glob, os, time

now = time.time()
claims = set(os.listdir(".claims"))
out = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        continue
    if any(pid in c and c.startswith("review-") for c in claims):
        continue
    if now - os.path.getmtime(f) < 1800:
        continue
    out.append((os.path.getmtime(f), f))
out.sort()
for _, f in out[:15]:
    print(f)
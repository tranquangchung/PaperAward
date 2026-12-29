#!/usr/bin/env python3
"""List .claims/review-<id> dirs whose review record is not yet written."""
import os, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLAIMS = os.path.join(ROOT, ".claims")
REVIEWS = os.path.join(ROOT, "data", "reviews_claude")

rows = []
for name in sorted(os.listdir(CLAIMS)):
    if not name.startswith("review-"):
        continue
    rid = name[len("review-"):]
    rec = os.path.join(REVIEWS, rid + ".json")
    if os.path.exists(rec):
        continue
    cdir = os.path.join(CLAIMS, name)
    try:
        contents = sorted(os.listdir(cdir))
        mtime = os.path.getmtime(cdir)
    except OSError:
        contents, mtime = ["<gone>"], 0.0
    rows.append((mtime, rid, contents))

rows.sort()
for mtime, rid, contents in rows:
    ts = time.strftime("%Y-%m-%d %H:%M", time.localtime(mtime))
    print(f"{ts}  review-{rid}  contents={contents}")
print(f"total pending: {len(rows)}")
#!/usr/bin/env python3
"""Pick next paper for claude review: oldest-unreviewed, skipping recent files
and any paper with an existing .claims/review-<id> dir (peer holds)."""
import json
import os
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMAINS = ("speech", "nlp", "vision", "ml")
CUTOFF = time.time() - 30 * 60


def main():
    cands = []
    for dom in DOMAINS:
        ddir = os.path.join(ROOT, "data", "papers", dom)
        if not os.path.isdir(ddir):
            continue
        for fn in sorted(os.listdir(ddir)):
            if not fn.endswith(".json"):
                continue
            pid = fn[:-5]
            if os.path.exists(os.path.join(ROOT, "data", "reviews_claude", pid + ".json")):
                continue
            if os.path.exists(os.path.join(ROOT, ".claims", "review-" + pid)):
                continue
            path = os.path.join(ddir, fn)
            mt = os.path.getmtime(path)
            if mt > CUTOFF:
                continue
            cands.append((mt, dom, pid))
    cands.sort()
    for mt, dom, pid in cands[:5]:
        age_h = (time.time() - mt) / 3600
        print(f"{dom}/{pid}  ({age_h:.0f}h old)")
    if not cands:
        print("NO_CANDIDATES")


if __name__ == "__main__":
    main()
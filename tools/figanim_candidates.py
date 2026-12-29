#!/usr/bin/env python3
"""List figure-anim candidates (unclaimed, no figure_anim yet) by citations.

Fast clone of tools/figanim.py cmd_next: inlines the claude_review_next safe()
check (valid JSON, unmodified >3h, no open non-review claim) instead of spawning
a subprocess per paper. Prints top-N rows: <cites>\t<id>\t<path>.
"""
import glob
import json
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
NOW = time.time()


def open_claim(pid):
    for c in glob.glob(f".claims/*{pid}*"):
        if os.path.basename(c).startswith("review-"):
            continue
        if not os.path.exists(os.path.join(c, "status")):
            return c
    return None


def main():
    topn = int(sys.argv[1]) if len(sys.argv) > 1 else 15
    cites = {}
    try:
        cites = {k: (v or {}).get("count") or 0
                 for k, v in json.load(open("data/citations.json")).items()}
    except Exception:
        pass
    rows = []
    for f in glob.glob("data/papers/*/*.json"):
        pid = os.path.basename(f)[:-5]
        if os.path.isdir(f".claims/figanim-{pid}"):
            continue
        try:
            d = json.load(open(f, encoding="utf-8"))
        except Exception:
            continue
        if d.get("figure_anim") or not d.get("paper_figures"):
            continue
        if NOW - os.path.getmtime(f) < 3 * 3600:
            continue
        if open_claim(pid):
            continue
        rows.append((-(cites.get(pid) or 0), pid, f))
    rows.sort()
    for neg, pid, f in rows[:topn]:
        print(f"{-neg}\t{pid}\t{f}")


if __name__ == "__main__":
    main()
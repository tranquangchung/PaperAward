#!/usr/bin/env python3
"""Enumerate review candidates and atomically claim the first free one.

Mirrors fast_review_next.py candidate logic, but mkdirs .claims/review-<pid>
in the same run so no peer can race us between scan and claim. Prints:
  CLAIMED <paper_file> <arxiv_id>
or NONE if nothing is free. Exits 1 if nothing claimed.
"""
import glob
import json
import os
import sys

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Build set of pids with open non-review claims ONCE (was per-file = slow)
open_other = set()
if os.path.isdir(".claims"):
    for name in os.listdir(".claims"):
        p = os.path.join(".claims", name)
        if not os.path.isdir(p) or os.path.exists(os.path.join(p, "status")):
            continue
        if name.startswith("review-"):
            continue
        if "-" in name:
            open_other.add(name.split("-", 1)[1])


def candidate_ok(f):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        return None
    if pid in open_other:
        return None
    if os.path.isdir(f".claims/review-{pid}"):
        return None
    try:
        with open(f) as fh:
            data = json.load(fh)
    except Exception:
        return None
    return data.get("arxiv_id", "?")


def main():
    cands = []
    for f in glob.glob("data/papers/*/*.json"):
        aid = candidate_ok(f)
        if aid is not None:
            cands.append((os.path.getmtime(f), f, aid))
    cands.sort()
    for _, f, aid in cands:
        pid = os.path.basename(f)[:-5]
        try:
            os.mkdir(f".claims/review-{pid}")
        except FileExistsError:
            continue  # peer grabbed it; try next
        print(f"CLAIMED {f} {aid}", flush=True)
        return 0
    print(f"NONE ({len(cands)} stale-checked)", flush=True)
    return 1


if __name__ == "__main__":
    sys.exit(main())
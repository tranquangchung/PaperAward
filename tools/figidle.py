#!/usr/bin/env python3
"""Idle scan: list papers with arxiv_id, no paper_figures, no claim dir."""
import json
import os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
papers_dir = os.path.join(root, "data", "papers")
claims_dir = os.path.join(root, ".claims")

cands = []
for dom in sorted(os.listdir(papers_dir)):
    ddir = os.path.join(papers_dir, dom)
    if not os.path.isdir(ddir):
        continue
    for fn in sorted(os.listdir(ddir)):
        if not fn.endswith(".json"):
            continue
        path = os.path.join(ddir, fn)
        try:
            with open(path) as f:
                data = json.load(f)
        except Exception:
            continue
        pid = data.get("id") or fn[:-5]
        if not data.get("arxiv_id") or "paper_figures" in data:
            continue
        if os.path.isdir(os.path.join(claims_dir, "fig-" + pid)):
            continue
        cands.append((data.get("must_read", {}).get("citations", 0), pid, path))

cands.sort(reverse=True)
print(f"{len(cands)} candidates")
for c, pid, path in cands[:5]:
    print(f"{c}\t{pid}\t{path}")
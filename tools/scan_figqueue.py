#!/usr/bin/env python3
"""List paper JSONs missing non-empty paper_figures, sorted by must_read.citations desc.

Skips files that fail to parse (reports them separately as BROKEN).
Shows claim-dir status when present.
"""
import glob
import json
import os

rows = []
broken = []
for path in sorted(glob.glob("data/papers/*/*.json")):
    try:
        with open(path, encoding="utf-8") as f:
            doc = json.load(f)
    except Exception as e:
        broken.append((path, str(e)[:60]))
        continue
    figs = doc.get("paper_figures") or []
    if figs:
        continue
    pid = os.path.basename(path)[:-5]
    citations = (doc.get("must_read") or {}).get("citations") or 0
    arxiv = doc.get("arxiv_id")
    claim = f".claims/fig-{pid}/status"
    status = ""
    if os.path.exists(claim):
        with open(claim, encoding="utf-8") as f:
            status = f.read().strip()
    rows.append((citations, pid, doc.get("domain", "?"), arxiv, status))

rows.sort(key=lambda r: -r[0])
for c, pid, dom, ax, st in rows:
    print(f"{c:>8}  {pid}  [{dom}]  arxiv={ax}  claim={st or '-'}")
if broken:
    print("--- BROKEN ---")
    for p, e in broken:
        print(p, e)
print(f"total_missing={len(rows)} broken={len(broken)}")
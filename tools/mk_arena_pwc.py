#!/usr/bin/env python3
"""Emit PwC archive rows for one board as an arena entries JSON list.
Usage: python3 tools/mk_arena_pwc.py <task-substr> <dataset-substr> <metric-substr> <out.json>
Skips rows without a paper URL or non-numeric metric values. No PwC prose copied.
"""
import json, sys

task_q, ds_q, met_q = (a.lower() for a in sys.argv[1:4])
out_path = sys.argv[4]
entries, seen = [], set()
for line in open(".cache/pwc/boards.jsonl"):
    b = json.loads(line)
    if task_q not in (b["task"] or "").lower():
        continue
    if ds_q not in (b["dataset"] or "").lower():
        continue
    for r in b["rows"]:
        for k, v in r["metrics"].items():
            if v is None or met_q not in k.lower():
                continue
            try:
                val = float(v)
            except (TypeError, ValueError):
                continue
            url = (r["paper_url"] or "").strip()
            if not url:
                continue
            key = (r["model"], val, url)
            if key in seen:
                continue
            seen.add(key)
            d = (r["paper_date"] or "")[:4]
            entries.append({
                "system": r["model"],
                "value": val,
                "year": int(d) if d.isdigit() else None,
                "paper_id": None,
                "url": url,
                "source": "Papers with Code archive",
                "verified": "pwc",
            })
with open(out_path, "w") as f:
    json.dump(entries, f, indent=1)
print(f"{len(entries)} entries -> {out_path}")
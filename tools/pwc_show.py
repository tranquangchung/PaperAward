#!/usr/bin/env python3
"""Show rows of PwC boards matching a dataset-name substring, with split/additional-data flags.
Usage: python3 tools/pwc_show.py <dataset-substring> [metric-substring]"""
import json, sys
q = sys.argv[1].lower()
m = sys.argv[2].lower() if len(sys.argv) > 2 else None
for line in open(".cache/pwc/boards.jsonl"):
    b = json.loads(line)
    if q not in (b["dataset"] or "").lower():
        continue
    mets = [x for x in b["metrics"] if not m or m in x.lower()]
    if not mets:
        continue
    print(f'### {b["task"]} | {b["dataset"]} | metrics: {mets}')
    for r in b["rows"]:
        mm = {k: v for k, v in r["metrics"].items() if v is not None and (not m or m in k.lower())}
        if not mm:
            continue
        print(f'  {r["model"]} | {mm} | addl={r["uses_additional_data"]} | {r["paper_date"]} | {r["paper_url"]}')
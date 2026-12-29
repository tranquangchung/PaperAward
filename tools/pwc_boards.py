#!/usr/bin/env python3
"""Flatten the Papers with Code archive leaderboards (huggingface.co/datasets/pwc-archive/evaluation-tables,
CC BY-SA 4.0, frozen mid-2025) into .cache/pwc/boards.jsonl: one line per (task, dataset) with its rows.
Usage: python3 tools/pwc_boards.py            # build
       python3 tools/pwc_boards.py grep <text> # list boards whose task/dataset contains text (case-insensitive)"""
import glob, json, sys
import pandas as pd
OUT = ".cache/pwc/boards.jsonl"
def tolist(x):
    return [] if x is None else list(x)
def walk(task, out):
    for ds in tolist(task.get("datasets")):
        sota = ds.get("sota") or {}
        rows = []
        for r in tolist(sota.get("rows")):
            rows.append({"model": r.get("model_name"), "metrics": dict(r.get("metrics") or {}),
                         "paper_title": r.get("paper_title"), "paper_url": r.get("paper_url"),
                         "paper_date": r.get("paper_date"), "uses_additional_data": r.get("uses_additional_data")})
        if rows:
            out.append({"task": task.get("task"), "dataset": ds.get("dataset"),
                        "metrics": tolist(sota.get("metrics")), "rows": rows})
    for st in tolist(task.get("subtasks")):
        walk(st, out)
if len(sys.argv) > 2 and sys.argv[1] == "grep":
    q = sys.argv[2].lower()
    for line in open(OUT):
        b = json.loads(line)
        if q in (b["task"] or "").lower() or q in (b["dataset"] or "").lower():
            print(f'{b["task"]} | {b["dataset"]} | {len(b["rows"])} rows | {b["metrics"][:4]}')
    sys.exit()
df = pd.concat(pd.read_parquet(f) for f in sorted(glob.glob(".cache/pwc/evaluation-tables/*.parquet")))
out = []
for t in df.to_dict("records"):
    walk(t, out)
with open(OUT, "w") as f:
    for b in out:
        f.write(json.dumps(b, ensure_ascii=False, default=str) + "\n")
print(len(out), "boards ->", OUT)

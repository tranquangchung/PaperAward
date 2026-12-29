#!/usr/bin/env python3
"""Audit 'no fixed counts' directive: walkthrough step counts, pseudocode '# Step N'
counts, and results_table(s) shape across all paper JSONs. Read-only."""
import json, glob, re

STEP_RE = re.compile(r"#\s*Step\s+(\d+)", re.I)

def max_steps(code):
    nums = [int(m) for m in STEP_RE.findall(code or "")]
    return max(nums) if nums else 0

rows = []
for f in sorted(glob.glob("data/papers/*/*.json")):
    try:
        d = json.load(open(f))
    except Exception as e:
        rows.append((f, "BROKEN", str(e)[:40], "", "", ""))
        continue
    wt = d.get("walkthrough") or []
    n_walk = len(wt) if isinstance(wt, list) else -1
    pseudo = d.get("pseudocode")
    if isinstance(pseudo, dict):
        code = pseudo.get("code", "")
    elif isinstance(pseudo, str):
        code = pseudo
    elif isinstance(pseudo, list):
        code = "\n".join(x if isinstance(x, str) else x.get("code", "") for x in pseudo)
    else:
        code = ""
    n_pseudo = max_steps(code)
    rt = d.get("results_tables")
    rt_s = f"tables:{len(rt)}" if isinstance(rt, list) else ("SINGLE" if d.get("results_table") else "none")
    flag = ""
    if isinstance(wt, list) and n_walk and not (2 <= n_walk <= 15):
        flag += " WALK!"
    if n_pseudo and n_walk and n_pseudo != n_walk:
        flag += " PSEUDO-MISMATCH!"
    if isinstance(rt, list):
        for i, t in enumerate(rt):
            if not isinstance(t, dict) or not all(k in t for k in ("caption", "columns", "rows", "source")):
                flag += f" TABLE{i}-BAD!"
    rows.append((f, n_walk, n_pseudo, rt_s, flag, ""))

for r in rows:
    print(f"{str(r[1]):>3} walk | {str(r[2]):>2} pseudo | {r[3]:<9} | {' '.join(r[4:]).strip()} | {r[0]}")
print("total:", len(rows))
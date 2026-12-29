#!/usr/bin/env python3
"""For each handoff with verdict 'fixes', show paper mtime vs review mtime
and claim status, so stale (worker-never-applied) fixes can be spotted."""
import glob, json, os, time

def mt(p):
    try: return time.strftime("%m-%d %H:%M", time.gmtime(os.path.getmtime(p)))
    except OSError: return "-"

rows = []
for rf in sorted(glob.glob("data/reviews_claude/*.json")):
    try: d = json.load(open(rf))
    except Exception: continue
    if d.get("verdict") != "fixes": continue
    pid = d.get("id") or os.path.basename(rf)[:-5]
    pf = glob.glob(f"data/papers/*/{pid}.json")
    pf = pf[0] if pf else "(paper missing)"
    claim = f".claims/review-{pid}"
    st = mt(os.path.join(claim, "status")) if os.path.isdir(claim) else "no-claim"
    fx = d.get("fixes") or []
    nfix = len(fx) if isinstance(fx, list) else fx
    rows.append((mt(rf), mt(pf), st, nfix, pid, pf))

print(f"{'reviewed':<12} {'paper_mod':<12} {'claim_status':<12} {'nfix':<4} id")
for r in rows:
    print(f"{r[0]:<12} {r[1]:<12} {r[2]:<12} {r[3]:<4} {r[4]}  {r[5]}")
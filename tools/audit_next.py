#!/usr/bin/env python3
"""Next paper for the strict auditor: already reviewed (data/reviews_claude/<id>.json),
not yet audited (data/audits/<id>.json), not claimed, SAFE to edit.
Qwen-reviewed papers first (weaker reviewer), then the rest; most recently reviewed first."""
import glob, json, os, subprocess, sys
c = []
ONLY_NEW = "--unreviewed" in sys.argv  # owner 2026-12-28: Haiku checks only papers nobody reviewed yet
for r in ([] if ONLY_NEW else glob.glob("data/reviews_claude/*.json")):
    pid = os.path.basename(r)[:-5]
    if os.path.exists(f"data/audits/{pid}.json") or os.path.isdir(f".claims/audit-{pid}"):
        continue
    f = glob.glob(f"data/papers/*/{pid}.json")
    if not f:
        continue
    try:
        model = json.load(open(r)).get("model", "")
    except Exception:
        model = ""
    c.append((0 if model == "qwen" else 1, -os.path.getmtime(r), f[0]))
# Fallback (owner wants strict checking of everything): unreviewed, unaudited papers,
# most-cited first, so the auditor never runs dry.
try:
    cits = json.load(open("data/citations.json"))
except Exception:
    cits = {}
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or os.path.exists(f"data/audits/{pid}.json") \
            or os.path.isdir(f".claims/audit-{pid}"):
        continue
    c.append((2, -((cits.get(pid) or {}).get("count") or 0), f))
for _, _, f in sorted(c):
    if subprocess.run([sys.executable, "tools/claude_review_next.py", "--check", f],
                      capture_output=True, text=True).stdout.strip() == "SAFE":
        print(f); break
else:
    print("NONE")

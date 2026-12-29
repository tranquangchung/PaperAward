#!/usr/bin/env python3
"""Print each verdict-'fixes' handoff's fixes (truncated) for spot-checking."""
import json
import sys

for pid in sys.argv[1:]:
    h = json.load(open(f"data/reviews_claude/{pid}.json"))
    print(f"=== {pid} verdict={h.get('verdict')}")
    fixes = h.get("fixes")
    if isinstance(fixes, int):
        print(f"  fixes=int {fixes}")
        continue
    for i, f in enumerate(fixes or []):
        if isinstance(f, dict):
            s = f.get("field", "?") + ": " + str(f.get("find", f))[:140]
        else:
            s = str(f)[:200]
        print(f"  [{i}] {s}")
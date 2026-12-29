#!/usr/bin/env python3
"""Dump walkthrough step titles + pseudocode for given paper JSONs. Read-only."""
import json, sys

for path in sys.argv[1:]:
    d = json.load(open(path))
    print("=" * 90)
    print(path)
    wt = d.get("walkthrough") or []
    for i, s in enumerate(wt, 1):
        title = s.get("title", "?") if isinstance(s, dict) else str(s)[:60]
        what = (s.get("what", "") if isinstance(s, dict) else "")[:100]
        print(f"  W{i}: {title} | {what}")
    pc = d.get("pseudocode")
    if pc is None:
        print("  PSEUDOCODE: MISSING")
    elif isinstance(pc, dict):
        code = pc.get("code", "")
        print(f"  PSEUDOCODE ({len(code.splitlines())} lines):")
        for ln in code.splitlines():
            print("   |", ln)
    elif isinstance(pc, str):
        print("  PSEUDOCODE (str):")
        for ln in pc.splitlines():
            print("   |", ln)
    print()
#!/usr/bin/env python3
"""Dump the learning-layer fields of a paper JSON for animation authoring.
Usage: python3 -I tools/anim/dump.py <paper.json> [more.json ...]
"""
import json
import sys

def main():
    for path in sys.argv[1:]:
        d = json.load(open(path, encoding="utf-8"))
        print("=" * 30, d["id"], "=" * 30)
        print("TITLE:", d["title"])
        print("ONE_LINER:", d.get("one_liner"))
        i5 = d.get("idea_in_5")
        if isinstance(i5, list):
            for x in i5:
                print("  I5:", x)
        else:
            print("  I5:", i5)
        for s in d.get("walkthrough", []):
            print("  WT:", s.get("title"), "|", s.get("what"), "|", s.get("why"))
        te = d.get("toy_example")
        if isinstance(te, dict):
            te = json.dumps(te, ensure_ascii=False)
        print("TOY:", (te or "")[:2000])
        rt = d.get("results_table")
        print("RESULTS:", json.dumps(rt, ensure_ascii=False)[:1800])
        pc = d.get("pseudocode")
        if pc:
            print("PSEUDO:", (pc.get("code") if isinstance(pc, dict) else str(pc))[:800])
        print()

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Dump the SPEC_V2 learning-layer fields of a paper JSON, compactly.

Usage: python3 -I tools/dump_paper.py <file.json> [more.json ...]
"""
import json
import sys

def main():
    for path in sys.argv[1:]:
        d = json.load(open(path, encoding="utf-8"))
        print("=" * 78)
        print("ID:", d["id"], "|", d.get("title"), "|", d.get("venue") or d.get("conference"))
        print("ONE_LINER:", d.get("one_liner"))
        print("IDEA_IN_5:", d.get("idea_in_5"))
        print("WALKTHROUGH:")
        for s in d.get("walkthrough", []):
            print("  -", s.get("title"), "|", s.get("what"), "| why:", s.get("why"))
        pc = d.get("pseudocode")
        print("PSEUDOCODE:")
        if isinstance(pc, dict):
            for k, v in pc.items():
                if isinstance(v, list):
                    print("  [%s]" % k)
                    for line in v:
                        print("     ", line)
                else:
                    print("  [%s] %s" % (k, v))
        else:
            for line in (pc or "").splitlines():
                print("   ", line)
        te = d.get("toy_example")
        if isinstance(te, dict):
            for k, v in te.items():
                print("TOY[%s]:" % k, v if not isinstance(v, list) else " | ".join(map(str, v)))
        else:
            print("TOY:", te)
        rt = d.get("results_table")
        if rt:
            print("RESULTS caption:", rt.get("caption"))
            print("  cols:", rt.get("columns"))
            for row in rt.get("rows", []):
                print("  ", row)
        print("KEY_EQS:")
        ke = d.get("key_equations")
        if isinstance(ke, list):
            for e in ke[:6]:
                if isinstance(e, dict):
                    print("  -", e.get("name"), ":", (e.get("formula") or e.get("eq") or "")[:120], "|", (e.get("meaning") or "")[:100])
                else:
                    print("  -", str(e)[:150])

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Dump v2 fields of a paper JSON for cross-audit."""
import json, sys

FIELDS = ["one_liner", "idea_in_5", "keywords", "toy_example", "pseudocode",
          "results_table", "results_takeaways", "must_read", "remember",
          "walkthrough", "metrics"]

def main(path):
    d = json.load(open(path))
    print("== id:", d.get("id"))
    for f in FIELDS:
        v = d.get(f)
        if v is None:
            print(f"-- {f}: MISSING")
            continue
        print(f"-- {f}:")
        if isinstance(v, str):
            print(v)
        else:
            print(json.dumps(v, indent=1, ensure_ascii=False))

if __name__ == "__main__":
    main(sys.argv[1])
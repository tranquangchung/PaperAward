#!/usr/bin/env python3
"""Dump v2 audit fields from a paper JSON (audit worker helper)."""
import json, sys

def main(path):
    d = json.load(open(path))
    print("== id:", d["id"])
    print("== one_liner:", d.get("one_liner"))
    print("== idea_in_5:", d.get("idea_in_5"))
    print("== keywords:")
    for k in d.get("keywords", []):
        print(f"   - {k['term']} | found={k.get('foundation')} | {k.get('meaning')}")
    print("== toy_example:", d.get("toy_example"))
    print("== pseudocode:", json.dumps(d.get("pseudocode"), indent=1))
    rt = d.get("results_table")
    print("== results_table:", json.dumps(rt, indent=1) if rt else None)
    print("== results_takeaways:", json.dumps(d.get("results_takeaways"), indent=1))
    print("== must_read:", json.dumps(d.get("must_read"), indent=1))
    print("== prerequisites_v2:", json.dumps(d.get("prerequisites_v2")))
    print("== time_to_read:", d.get("time_to_read"))

if __name__ == "__main__":
    for p in sys.argv[1:]:
        main(p)
        print()
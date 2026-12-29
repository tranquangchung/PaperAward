#!/usr/bin/env python3
"""Apply machine-parseable {field,find,replace,why} fixes from a handoff JSON
directly into the paper JSON file (raw text). Doubles backslashes in replace
values so the file gets valid JSON escapes. Verifies occurrence counts."""
import glob
import json
import sys

EXPECT = {
    "saxena-embedkgqa-acl2020": [1, 2],
    "spt-iccv2013": [1],
}


def apply(pid):
    h = json.load(open(f"data/reviews_claude/{pid}.json"))
    fixes = h.get("fixes")
    if not isinstance(fixes, list):
        print(pid, "SKIP: fixes not a list")
        return
    pf = glob.glob(f"data/papers/*/{pid}.json")
    if not pf:
        print(pid, "SKIP: paper missing")
        return
    pf = pf[0]
    raw = open(pf, encoding="utf-8").read()
    exp = EXPECT.get(pid, [])
    ok = True
    for i, fx in enumerate(fixes):
        if not isinstance(fx, dict) or "find" not in fx:
            print(pid, f"fix {i} SKIP: not a find/replace dict")
            ok = False
            continue
        find, rep = fx["find"], fx["replace"]
        rep = rep.replace("\\", "\\\\")
        n = raw.count(find)
        if i < len(exp) and n != exp[i]:
            print(pid, f"fix {i} SKIP: found {n}, expected {exp[i]}")
            ok = False
            continue
        if n == 0:
            print(pid, f"fix {i}: find-string absent (already applied?)")
            continue
        raw = raw.replace(find, rep)
        print(pid, f"fix {i}: replaced {n} occurrence(s)")
    if ok:
        open(pf, "w", encoding="utf-8").write(raw)
        print(pid, "WROTE", pf)
    else:
        print(pid, "NOT written (count mismatch)")


if __name__ == "__main__":
    for pid in sys.argv[1:]:
        apply(pid)
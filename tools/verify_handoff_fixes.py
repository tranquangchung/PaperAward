#!/usr/bin/env python3
"""For each verdict-'fixes' handoff, check machine-parseable find-strings
against the paper file (both sides JSON-decoded, so backslash-normalized).
Prints per-handoff: n machine fixes, how many are STILL PRESENT in the paper
(0 = all applied). Fixes that are prose/int are reported as unverifiable."""
import glob
import json
import sys


def paper_texts(pid):
    pf = glob.glob(f"data/papers/*/{pid}.json")
    if not pf:
        return None, None
    d = json.load(open(pf[0], encoding="utf-8"))

    def strings(obj):
        if isinstance(obj, str):
            yield obj
        elif isinstance(obj, dict):
            for v in obj.values():
                yield from strings(v)
        elif isinstance(obj, list):
            for v in obj:
                yield from strings(v)

    return pf[0], "\n".join(strings(d))


def check(pid):
    h = json.load(open(f"data/reviews_claude/{pid}.json"))
    if h.get("verdict") != "fixes":
        print(f"{pid}: verdict={h.get('verdict')} (not 'fixes')")
        return
    fixes = h.get("fixes")
    if not isinstance(fixes, list):
        print(f"{pid}: fixes is {type(fixes).__name__} -> unverifiable")
        return
    pf, text = paper_texts(pid)
    if pf is None:
        print(f"{pid}: paper missing")
        return
    dicts = [f for f in fixes if isinstance(f, dict) and "find" in f]
    prose = len(fixes) - len(dicts)
    present = []
    for i, f in enumerate(dicts):
        if f["find"] in text:
            present.append(i)
    tag = "ALL-APPLIED" if not present else f"STILL-PRESENT:{present}"
    print(f"{pid}: {len(fixes)} fixes ({len(dicts)} machine, {prose} prose) {tag}")


if __name__ == "__main__":
    for pid in sys.argv[1:]:
        try:
            check(pid)
        except Exception as e:
            print(f"{pid}: ERROR {e}")
#!/usr/bin/env python3
"""Generic arena scan: find site-paper result rows whose table caption/source
matches a regex (case-insensitive). Usage: python3 tools/scan_arena.py <regex>

Walks data/papers/**/*.json; inspects results_table / results_tables /
experiments structures for dicts containing a "rows" list; prints matches.
"""
import json
import re
import sys
import glob


def walk(obj, path, out):
    if isinstance(obj, dict):
        rows = obj.get("rows")
        if isinstance(rows, list):
            cap = " ".join(str(obj.get(k, "")) for k in ("caption", "name", "source", "title"))
            out.append((path, cap, obj))
        for k, v in obj.items():
            walk(v, path + "." + str(k), out)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            walk(v, path + "[%d]" % i, out)


def main():
    pat = re.compile(sys.argv[1], re.IGNORECASE)
    files = sorted(glob.glob("data/papers/**/*.json", recursive=True))
    for f in files:
        try:
            p = json.load(open(f))
        except Exception:
            continue
        found = []
        for key in ("results_table", "results_tables", "experiments"):
            if key in p:
                found = []
                walk(p[key], key, found)
                hit = [t for t in found if pat.search(t[1])]
                for path, cap, tbl in hit:
                    print("=" * 80)
                    print(f, "|", p.get("id"), "|", p.get("arxiv_id"), "|", path)
                    print("CAPTION:", cap[:200])
                    cols = tbl.get("columns") or tbl.get("header") or []
                    if cols:
                        print("COLS:", cols)
                    for r in tbl.get("rows") or []:
                        print("ROW:", json.dumps(r, ensure_ascii=False)[:300])
        # also scan experiments text-ish structures not covered above
        if "experiments" in p and not any(k.startswith("experiments") for k in ()):
            pass


if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Dump the animation-relevant fields of paper JSONs (compact)."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def dump(pid: str) -> None:
    for p in ROOT.glob("data/papers/*/" + pid + ".json"):
        d = json.loads(p.read_text())
        print("=" * 100)
        print("ID:", d["id"], "|", d.get("venue"), "|", d.get("title"))
        print("-- one_liner:", d.get("one_liner"))
        print("-- idea_in_5:", d.get("idea_in_5"))
        for w in d.get("walkthrough", []):
            print("   *", w.get("title"), "::", w.get("what"))
        pc = d.get("pseudocode")
        if isinstance(pc, str):
            pc = {"code": pc}
        if isinstance(pc, list):
            pc = {"code": "\n".join(str(x) for x in pc)}
        pc = pc or {}
        print("-- pseudocode:", (pc.get("code") or "").replace("\n", " ǀ "))
        te = d.get("toy_example") or ""
        print("-- toy_example:", te.replace("\n", " ǀ ")[:1600])
        rt = d.get("results_table") or {}
        print("-- results_table caption:", rt.get("caption"))
        print("   columns:", rt.get("columns"))
        for r in rt.get("rows", []):
            print("   row:", r)
        return
    print("NOT FOUND:", pid)


if __name__ == "__main__":
    for pid in sys.argv[1:]:
        dump(pid)
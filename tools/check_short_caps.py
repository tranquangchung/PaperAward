#!/usr/bin/env python3
"""Check SHORT FIRST length budget caps (SPEC_V2.md) for a paper JSON file."""
import json
import re
import sys


def wc(text):
    # naive whitespace word count (matches a simple checker)
    return len(text.split())


def sentences(text):
    return len([s for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s])


def main(path):
    d = json.load(open(path, encoding="utf-8"))
    fails = []

    def cap(name, n, limit, strict=False):
        ok = n <= limit
        if strict and n != limit:
            ok = False
        tag = "OK " if ok else "FAIL"
        print(f"  {tag} {name}: {n} (cap {limit}{'' if strict else ' max'})")
        if not ok:
            fails.append(name)

    print(path)
    cap("tldr words", wc(d["tldr"]), 40)
    cap("one_liner words", wc(d["one_liner"]), 25)
    kw = d.get("keywords", [])
    cap("keywords count", len(kw), 8)
    if len(kw) < 5:
        fails.append("keywords count min 5")
    for k in kw:
        cap(f"keyword '{k['term']}' meaning words", wc(k["meaning"]), 15)
    cap("idea_in_5 words", wc(d["idea_in_5"]), 80)
    cap("idea_in_5 sentences", sentences(d["idea_in_5"]), 5, strict=True)
    cap("analogy words", wc(d["analogy"]), 50)
    cap("toy_example words", wc(d["toy_example"]), 150)
    wt = d["walkthrough"]
    cap("walkthrough steps", len(wt), 5)
    if len(wt) < 3:
        fails.append("walkthrough min 3")
    for i, s in enumerate(wt, 1):
        cap(f"walkthrough {i} what", wc(s["what"]), 30)
        cap(f"walkthrough {i} why", wc(s["why"]), 25)
    ke = d["key_equations"]
    cap("key_equations", len(ke), 2)
    for i, e in enumerate(ke, 1):
        cap(f"equation {i} intuition", wc(e.get("intuition", "")), 30)
        cap(f"equation {i} symbols", len(e.get("symbols", [])), 5)
    cap("metrics", len(d["metrics"]), 3)
    rt = d["results_takeaways"]
    cap("results_takeaways", len(rt), 3)
    for i, t in enumerate(rt, 1):
        cap(f"takeaway {i} claim", wc(t["claim"]), 20)
    cap("remember", len(d["remember"]), 3, strict=True)
    for i, b in enumerate(d["remember"], 1):
        cap(f"remember {i}", wc(b), 15)
    cap("self_check", len(d["self_check"]), 3, strict=True)

    if fails:
        print(f"\n{len(fails)} FAIL(S): {fails}")
        sys.exit(1)
    print("\nAll SHORT FIRST caps OK")


if __name__ == "__main__":
    main(sys.argv[1])
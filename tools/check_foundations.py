#!/usr/bin/env python3
"""Spec checks for data/foundations/*.json (mirrors SPEC_FOUNDATIONS.md caps)."""
import json, glob, sys, re

ORDER = ["id", "title", "group", "one_liner", "keywords", "diagram",
         "key_idea", "toy_example", "pseudocode", "key_equations",
         "remember", "pitfalls", "origin", "learn_more", "animation"]

def wc(s):
    return len(re.findall(r"\S+", s))

def check(path):
    errs = []
    with open(path) as f:
        d = json.load(f)
    keys = list(d.keys())
    if keys != [k for k in ORDER if k in keys] or set(keys) - set(ORDER):
        errs.append(f"field order/set off: {keys}")
    if wc(d["one_liner"]) > 25:
        errs.append(f"one_liner {wc(d['one_liner'])}w > 25")
    if not 3 <= len(d["keywords"]) <= 6:
        errs.append("keywords count")
    for kw in d["keywords"]:
        if wc(kw["meaning"]) > 15:
            errs.append(f"keyword meaning >15w: {kw['term']}")
    mm = d["diagram"]["mermaid"]
    if not mm.startswith("flowchart TD"):
        errs.append("mermaid must start 'flowchart TD'")
    nodes = set(re.findall(r"(?:^|\n)\s*([A-Za-z0-9_]+)\[", mm))
    if len(nodes) > 8:
        errs.append(f"mermaid {len(nodes)} nodes > 8")
    if wc(d["key_idea"]) > 80:
        errs.append(f"key_idea {wc(d['key_idea'])}w > 80")
    if "(toy numbers)" not in d["toy_example"]:
        errs.append("toy_example missing '(toy numbers)' label")
    if wc(d["toy_example"]) > 150:
        errs.append(f"toy_example {wc(d['toy_example'])}w > 150")
    code = d["pseudocode"]["code"]
    lines = code.split("\n")
    if any(not l.strip() for l in lines):
        errs.append("pseudocode has blank line(s)")
    if not 8 <= len(lines) <= 20:
        errs.append(f"pseudocode {len(lines)} lines (need 8-20)")
    if d["pseudocode"]["lang"] != "python":
        errs.append("pseudocode lang != python")
    if wc(d["pseudocode"]["caption"]) > 20:
        errs.append("pseudocode caption > 20w")
    if not 0 <= len(d["key_equations"]) <= 2:
        errs.append("key_equations count")
    if len(d["remember"]) != 3:
        errs.append("remember must be exactly 3")
    for r in d["remember"]:
        if wc(r) > 15:
            errs.append(f"remember >15w: {r[:30]}")
    if len(d["pitfalls"]) > 3:
        errs.append("pitfalls > 3")
    for p in d["pitfalls"]:
        if wc(p) > 20:
            errs.append(f"pitfall >20w: {p[:30]}")
    if "paper" not in d["origin"] or not d["origin"]["url"].startswith("http"):
        errs.append("origin incomplete")
    if not 1 <= len(d["learn_more"]) <= 3:
        errs.append("learn_more count")
    for lm in d["learn_more"]:
        if lm["type"] not in ("article", "video", "course"):
            errs.append(f"learn_more bad type: {lm['type']}")
    total = wc(d["one_liner"]) + wc(d["key_idea"]) + wc(d["toy_example"])
    total += sum(wc(kw["term"]) + wc(kw["meaning"]) for kw in d["keywords"])
    total += wc(d["remember"] and " ".join(d["remember"])) + sum(wc(p) for p in d["pitfalls"])
    total += wc(" ".join(str(e.get("intuition", "")) for e in d["key_equations"]))
    total += wc(d["diagram"]["caption"])
    if "animation" in d:
        total += wc(d["animation"].get("caption", ""))
    if total > 500:
        errs.append(f"visible words ~{total} > 500")
    return errs

fail = 0
files = sorted(glob.glob("data/foundations/*.json"))
if not files:
    print("no files found; run from repo root"); sys.exit(1)
for path in files:
    try:
        errs = check(path)
    except Exception as e:
        errs = [f"parse error: {e}"]
    if errs:
        fail = 1
        print(f"BAD {path}")
        for e in errs:
            print(f"     - {e}")
    else:
        print(f"OK  {path}")
sys.exit(fail)
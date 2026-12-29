#!/usr/bin/env python3
"""Re-scan paper_figures entries in the queue for machine-checkable issues.

Prints one line per paper file that still has issues:
  <path> <idx>:<tag>[,...];...
Tags: NO-FIELD not-dict file missing-file label section keys cap-prefix cap-$ long-wts wts-math
Exit code 0 always; use the output directly.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUEUE = "/tmp/figqueue.txt"
MATH_RE = re.compile(r"\$|\\\\[a-zA-Z]+|\^_")
LABEL_RE = re.compile(r"^Figure \d+$")
CAP_RE = re.compile(r"^(Figure|Fig\.?) ?\d+[\.:]")
SECTIONS = {"idea", "method", "results", "story"}
KEYS = {"file", "label", "section", "what_to_see", "caption"}

def scan(path):
    try:
        d = json.load(open(path))
    except Exception:
        return ["not-dict"]
    figs = d.get("paper_figures")
    if figs is None:
        return ["NO-FIELD"]
    out = []
    for i, f in enumerate(figs):
        tags = set()
        if not isinstance(f, dict):
            out.append(f"{i}:not-dict")
            continue
        extra = set(f) - KEYS
        missing = KEYS - set(f)
        if extra or missing:
            tags.add("keys")
        lab = f.get("label", "")
        if not LABEL_RE.match(str(lab)):
            tags.add("label")
        sec = f.get("section", "")
        if sec not in SECTIONS:
            tags.add("section")
        cap = str(f.get("caption", ""))
        if not CAP_RE.match(cap.strip()):
            tags.add("cap-prefix")
        if "$" in cap:
            tags.add("cap-$")
        wts = str(f.get("what_to_see", ""))
        if len(wts.split()) > 35:
            tags.add("long-wts")
        if MATH_RE.search(wts):
            tags.add("wts-math")
        fn = str(f.get("file", ""))
        if not fn.startswith("assets/figs/") or not fn.endswith(".png"):
            tags.add("file")
        elif not os.path.exists(os.path.join(ROOT, fn)):
            tags.add("missing-file")
        if tags:
            out.append(f"{i}:{','.join(sorted(tags))}")
    return out

def main():
    ids = [l.strip() for l in open(QUEUE) if l.strip()]
    n_bad = 0
    for pid in ids:
        for dom in ("ml", "nlp", "speech", "vision"):
            path = os.path.join(ROOT, "data", "papers", dom, pid + ".json")
            if os.path.exists(path):
                break
        else:
            print(f"MISSING {pid}")
            continue
        issues = scan(path)
        if issues:
            n_bad += 1
            print(f"{path} {';'.join(issues)}")
    print(f"TOTAL_BAD: {n_bad}")

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Normalize the `conference` field to the bare short venue name (no year).

  python3 tools/normalize_conference.py           # rewrite data/papers/*/*.json in place
  python3 tools/normalize_conference.py --check   # only list what would change
Also importable: norm(name) -> short name. build_index.py uses it, so the
site filter stays clean even if a worker writes "Interspeech 2023".
"""
import glob, json, re, sys, os

ALIASES = [  # (regex on the year-stripped name, short name); first match wins
    (r"learning representations", "ICLR"),
    (r"international conference on machine learning", "ICML"),
    (r"^nips$|neural information processing", "NeurIPS"),
    (r"european conference on computer vision", "ECCV"),
    (r"computer vision and pattern recognition", "CVPR"),
    (r"international conference on computer vision", "ICCV"),
    (r"acoustics, speech,? and signal processing", "ICASSP"),
    (r"transactions on audio, speech,? and language", "TASLP"),
    (r"transactions of the association for computational linguistics", "TACL"),
    (r"^cl$", "Computational Linguistics"),
    (r"annual meeting of the association for computational linguistics", "ACL"),
    (r"^emnlp-conll$", "EMNLP"),
    (r"^naacl srw$", "NAACL"),
    (r"^interspeech$", "Interspeech"),
    (r"transactions on image processing", "TIP"),
    (r"transactions on pattern analysis", "TPAMI"),
]

def norm(name):
    if not isinstance(name, str):
        return name
    s = name.strip()
    s = re.sub(r"^IEEE\s+(?=[A-Z]{3,}\b)", "", s)            # "IEEE ICASSP 2023"
    s = re.sub(r"^\d+(st|nd|rd|th)\s+", "", s)              # "35th Annual Meeting ..."
    s = re.sub(r"[\s,'-]*\b(19|20)\d\d\b\s*$", "", s).strip()  # trailing year
    for pat, short in ALIASES:
        if re.search(pat, s, re.I):
            return short
    m = re.search(r"\(([A-Za-z][A-Za-z-]+)\)\s*$", s)          # "... (XYZ)"
    if m:
        return m.group(1)
    return s

def main():
    check = "--check" in sys.argv
    root = os.environ.get("PA_ROOT", ".")
    n = 0
    for f in sorted(glob.glob(os.path.join(root, "data/papers/*/*.json"))):
        try:
            raw = open(f, encoding="utf-8").read()
            d = json.loads(raw)
        except Exception:
            continue
        old = d.get("conference")
        new = norm(old)
        if (not new or new == "IEEE") and d.get("venue"):       # empty -> derive from venue
            new = norm(d["venue"])
        if new != old:
            n += 1
            print(f"{f}: {old!r} -> {new!r}")
            if not check:
                d["conference"] = new
                with open(f, "w", encoding="utf-8") as fh:
                    json.dump(d, fh, ensure_ascii=False, indent=2)
                    fh.write("\n")
    print(f"{'would change' if check else 'changed'}: {n}")

if __name__ == "__main__":
    main()

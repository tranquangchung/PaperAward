#!/usr/bin/env python3
"""Fix section numbers in reading_guide of lambada-acl2016.json.

Paper structure (verified in .cache/1606.06031.txt):
  1 Introduction; 2 Related datasets (CNNDM/CBT); 3 LAMBADA dataset
  (3.1 Data collection incl. automated filters + human norming, 3.2 Dataset
  statistics, 3.3 Dataset analysis); 4 Modeling experiments (Table 1).
Old text wrongly said section 2 = dataset construction, section 3 = human norming.
"""
import json
import sys

PATH = "data/papers/nlp/lambada-acl2016.json"

REPL = [
    (
        "Read section 2 for the dataset construction and the filtering funnel, "
        "section 3 for the human norming steps and their cost, and section 4",
        "Read section 3.1 for the dataset construction, the filtering funnel and "
        "the human norming steps with their cost, and section 4",
    ),
    (
        "Sections on related work are skippable",
        "Section 2 on related datasets is skippable",
    ),
]

with open(PATH, encoding="utf-8") as f:
    raw = f.read()

# Phase 1: assert counts on ORIGINAL text.
for old, _new in REPL:
    n = raw.count(old)
    if n != 1:
        print(f"FAIL: expected 1 occurrence, got {n}: {old[:60]!r}")
        sys.exit(1)

# Phase 2: replace.
for old, new in REPL:
    raw = raw.replace(old, new)

# Sanity: valid JSON and field updated.
d = json.loads(raw)
assert "section 3.1 for the dataset construction" in d["reading_guide"]
assert "Section 2 on related datasets is skippable" in d["reading_guide"]

with open(PATH, "w", encoding="utf-8") as f:
    f.write(raw)
print(f"OK: {len(REPL)} replacements written")
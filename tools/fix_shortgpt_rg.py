#!/usr/bin/env python3
"""Fix two reading_guide errors in data/papers/nlp/shortgpt-acl2024.json.

1. Table 4 (GPTQ composition) is discussed in Section 4.5 (Orthogonal to
   Quantization), not 4.4 (which is the RWKV/Mamba section for Table 3).
2. Appendix A is the math explaining why pre-norm makes deep layers similar
   (i.e. seemingly redundant). The "final layer FFN still matters" finding is
   the MAIN TEXT's empirical result (Sec 2.2 / Table 1), which contradicts
   Appendix A -- the JSON had it backwards.
"""
import json
import sys

PATH = "data/papers/nlp/shortgpt-acl2024.json"

FIXES = [
    (
        "Table 3 (RWKV/Mamba caveat), §4.4 Table 4 (GPTQ composition), "
        "§4.5 Table 5 (quantize-then-remove interaction)",
        "Table 3 (§4.4, RWKV/Mamba caveat), §4.5 Tables 4–5 (GPTQ composition; "
        "quantize-then-remove interaction)",
    ),
    (
        "Appendix A's observation that the final layer's FFN still matters "
        "contradicts a naive 'remove the tail' reading — worth the five minutes.",
        "Appendix A mathematically explains why pre-norm makes deeper layers look "
        "redundant; the main text's finding that the final layer's FFN still matters "
        "contradicts that story — and any naive 'remove the tail' reading — worth the "
        "five minutes.",
    ),
]

with open(PATH, encoding="utf-8") as f:
    text = f.read()

# Phase 1: assert every fix matches exactly once on the ORIGINAL text.
for i, (old, new) in enumerate(FIXES, 1):
    n = text.count(old)
    if n != 1:
        print(f"FAIL: fix {i} matched {n} times (expected 1)")
        sys.exit(1)

# Phase 2: apply, then verify each new string appears.
for old, new in FIXES:
    text = text.replace(old, new)

for i, (old, new) in enumerate(FIXES, 1):
    if text.count(new) != 1:
        print(f"FAIL: post-check fix {i}")
        sys.exit(1)
    if text.count(old) != 0:
        print(f"FAIL: old text still present after fix {i}")
        sys.exit(1)

json.loads(text)  # syntax check

with open(PATH, "w", encoding="utf-8") as f:
    f.write(text)

print(f"OK: {len(FIXES)} fixes applied")
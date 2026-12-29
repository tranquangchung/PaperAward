#!/usr/bin/env python3
"""Fix shortgpt-acl2024: C3 'nearly zero' claim (takeaway-3 + limitations) and LaCo provenance wording."""
import sys

PATH = "data/papers/nlp/shortgpt-acl2024.json"

FIXES = [
    (
        "show XSum/C3 dropping to nearly zero",
        "show XSum dropping to nearly zero",
    ),
    (
        "at 25% removal XSum and C3 drop to nearly zero on the 7B models (13B less so)",
        "at 25% removal XSum drops to nearly zero on the 7B models (the paper also names C3, though its own Table 2 keeps C3 around 40-56); 13B less so",
    ),
    (
        "(2) the LLMPruner/SliceGPT/LaCo numbers in Table 2 are taken from the LaCo paper's reports rather than re-run",
        "(2) Table 2 fully adopts the benchmark, model, and pruning ratio from the LaCo paper",
    ),
]

def main():
    with open(PATH, encoding="utf-8") as f:
        text = f.read()
    orig = text
    for old, new in FIXES:
        n = text.count(old)
        if n != 1:
            print(f"FAIL: count={n} for {old[:60]!r}")
            sys.exit(1)
        text = text.replace(old, new)
    if text == orig:
        print("FAIL: no change")
        sys.exit(1)
    with open(PATH, "w", encoding="utf-8") as f:
        f.write(text)
    print("OK: 3 fixes applied")

if __name__ == "__main__":
    main()
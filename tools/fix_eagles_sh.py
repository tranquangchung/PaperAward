#!/usr/bin/env python3
"""Fix eagles-eccv2023: degree-3 SH is 16 coeffs/channel (48 RGB), not 27/3f^2.
Toy example byte math updated to match (52 attrs x 4B = 208B, 52B quantized)."""
import sys

PATH = "data/papers/vision/eagles-eccv2023.json"

PAIRS = [
    ("degree 3 gives 3 times f squared coefficients per channel",
     "degree 3 gives 16 coefficients per channel"),
    ("with 27 coefficients",
     "with 48 coefficients"),
    ("about 124 bytes",
     "about 208 bytes"),
    ("about 31 bytes",
     "about 52 bytes"),
    ("from about 236 MB to roughly 59 MB",
     "from about 208 MB to roughly 52 MB"),
]

raw = open(PATH, encoding="utf-8").read()

# Phase 1: assert counts on ORIGINAL text, replace nothing yet.
for old, new in PAIRS:
    c = raw.count(old)
    if c != 1:
        print(f"FAIL: {old!r} count={c} (expected 1)")
        sys.exit(1)

out = raw
for old, new in PAIRS:
    out = out.replace(old, new)

# Phase 2: sanity — new strings present, old gone, JSON still parses.
import json
json.loads(out)
for old, new in PAIRS:
    assert old not in out, old
    assert out.count(new) >= 1, new

open(PATH, "w", encoding="utf-8").write(out)
print("OK: 5 replacements applied")
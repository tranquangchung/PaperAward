#!/usr/bin/env python3
"""One-shot repair: corrupted math strings in text2videozero walkthrough."""
import json

PATH = "data/papers/vision/text2videozero-iccv2023.json"

with open(PATH, encoding="utf-8") as f:
    raw = f.read()

pairs = [
    (r"x_$T^{1}$", r"$x_T^{1}$", 1),
    (r"\\^{T'}\\$", r"$x_1^{T'}$", 3),
    (r"\\^{1:m}\\$", r"$x_T^{1:m}$", 1),
]
for old, new, n in pairs:
    c = raw.count(old)
    assert c == n, f"{old!r}: expected {n}, found {c}"
    raw = raw.replace(old, new)

json.loads(raw)  # sanity: still valid JSON
with open(PATH, "w", encoding="utf-8") as f:
    f.write(raw)
print("fixed 4 replacements, JSON valid")
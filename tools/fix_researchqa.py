import json, sys

path = "data/papers/nlp/researchqa-arxiv2025.json"
with open(path, encoding="utf-8") as f:
    text = f.read()

replacements = [
    ("7.7K", "7.6K", 10),
    ("96% of queries", "90% of queries", 3),
    ("96% queries", "90% queries", 1),
    ("80% are stylistically natural", "86% are stylistically similar", 1),
    ("5 of 8 fields", "4 of 8 fields", 4),
]

for old, new, expect in replacements:
    n = text.count(old)
    if n != expect:
        sys.exit(f"ABORT: {old!r} found {n} times, expected {expect}")
    text = text.replace(old, new)
    print(f"replaced {n}x: {old!r} -> {new!r}")

json.loads(text)  # validity check
with open(path, "w", encoding="utf-8") as f:
    f.write(text)
print("OK")
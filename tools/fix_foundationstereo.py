import json, sys

PATH = "data/papers/vision/foundationstereo-cvpr2025.json"
OLD = "ETH3D BP-1"
NEW = "ETH3D D1"

raw = open(PATH, encoding="utf-8").read()
n = raw.count(OLD)
if n != 2:
    print(f"ABORT: expected 2 occurrences of {OLD!r}, found {n}")
    sys.exit(1)
fixed = raw.replace(OLD, NEW)
d = json.loads(fixed)  # validity check
open(PATH, "w", encoding="utf-8").write(fixed)
print("OK: replaced 2 occurrences; JSON valid")
print("columns now:", json.dumps(d["results_tables"][0]["columns"], ensure_ascii=False))
print("evidence now:", d["results_takeaways"][0]["evidence"])
import json, sys

p = sys.argv[1]
raw = open(p, encoding="utf-8").read()
data = json.loads(raw)
bad = data["prerequisites"]
good = "".join(bad.split("; "))
old_lit = json.dumps(bad)
new_lit = json.dumps(good)
n = raw.count(old_lit)
assert n == 1, f"expected 1 occurrence, got {n}"
open(p, "w", encoding="utf-8").write(raw.replace(old_lit, new_lit))
print("OK", len(good), good[:80])
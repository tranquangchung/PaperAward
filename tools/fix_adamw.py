import json

P = "data/papers/ml/adamw-iclr2019.json"
d = json.load(open(P))

# Fix 1: method field — paper says regularization proportional to sqrt(s_i)
m = d["method"]
old1 = r"regularization proportional to $s_i$, i.e."
new1 = r"regularization proportional to $\sqrt{s_i}$, i.e."
assert m.count(old1) == 1, "method: pattern not unique"
d["method"] = m.replace(old1, new1)

# Fix 2: prop3 key_equation explanation — same sqrt(s_i) wording
ke = d["key_equations"]
hits = 0
for eq in ke:
    ex = eq.get("explanation", "")
    old2 = r"are regularized proportionally to $s_i$ —"
    if old2 in ex:
        assert ex.count(old2) == 1
        eq["explanation"] = ex.replace(old2, r"are regularized proportionally to $\sqrt{s_i}$ —")
        hits += 1
assert hits == 1, f"expected 1 prop3 hit, got {hits}"

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("fixed 2 occurrences of proportional-to-s_i -> sqrt(s_i)")
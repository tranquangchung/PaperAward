import json

P = "data/papers/ml/ladder-arxiv2015.json"
d = json.load(open(P))

eqs = d["key_equations"]
target = None
for e in eqs:
    if r"\frac{m_l}{N}" in e["latex"]:
        target = e
        break
assert target is not None, "pattern not found"
old = r"\frac{m_l}{N}"
new = r"\frac{1}{m_l N}"
target["latex"] = target["latex"].replace(old, new)
assert new in target["latex"] and old not in target["latex"]

# add symbol N to entry 5 (paper defines N explicitly)
assert not any(s["symbol"] == "N" for s in target["symbols"])
target["symbols"].append({"symbol": "N", "meaning": "number of training samples"})

# reading_guide: Section 2 derives only the denoising cost
rg = d["reading_guide"]
assert "the two-cost derivation" in rg
rg = rg.replace("the two-cost derivation", "the denoising-cost derivation")
d["reading_guide"] = rg
assert "the two-cost derivation" not in d["reading_guide"]

json.dump(d, open(P, "w"), indent=2, ensure_ascii=False)
open(P, "a").write("\n")
print("fixed: coefficient, symbol N, reading_guide")
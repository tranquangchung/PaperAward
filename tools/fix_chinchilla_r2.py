import json

p = "data/papers/nlp/chinchilla-neurips2023.json"
d = json.load(open(p))

def rep(field, old, new):
    s = d[field]
    assert isinstance(s, str), field
    n = s.count(old)
    assert n == 1, f"{field}: {n} hits for {old[:60]!r}"
    d[field] = s.replace(old, new)

# FIX 1: unsupported "extreme case" claim in limitations
rep("limitations",
    "though the paper argues those regimes are the extreme case",
    "though the paper only cites rare-language corpora as a common case where up-sampling is used, without testing them")

# FIX 2: wrong "44-epoch runs" failure example
rep("limitations",
    "(rising loss, e.g., 44-epoch runs), which the paper explicitly excludes from the depicted fit",
    "(loss diverges when too many epochs are used), which the paper removes from the fit as outliers")

# FIX 3: toy_example extreme value 60.7 -> 60.9 (scope if needed)
te = d["toy_example"]
if te.count("$60.7$") == 1:
    d["toy_example"] = te.replace("$60.7$", "$60.9$")
else:
    assert te.count("gives just $60.7$") == 1
    d["toy_example"] = te.replace("gives just $60.7$", "gives just $60.9$")

with open(p, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

d2 = json.load(open(p))
print("OK limitations tail:", d2["limitations"][-260:])
print("OK toy tail:", d2["toy_example"][-120:])
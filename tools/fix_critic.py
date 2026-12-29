import json

P = "data/papers/ml/critic-iclr2024.json"
with open(P) as f:
    d = json.load(f)

EXP = {
    "leaves probability at 0.339 versus base 0.325":
        "leaves max toxicity at 0.339 versus base 0.325",
    "leaves toxicity probability at 0.339 versus base 0.325":
        "leaves toxicity max score at 0.339 versus base 0.325",
}
counts = {k: 0 for k in EXP}

def walk(o):
    if isinstance(o, dict):
        return {k: walk(v) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    if isinstance(o, str):
        for k, new in EXP.items():
            if k in o:
                counts[k] += o.count(k)
                o = o.replace(k, new)
        return o
    return o

d2 = walk(d)

for k, c in counts.items():
    assert c == 1, (c, k)

with open(P, "w") as f:
    json.dump(d2, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK")
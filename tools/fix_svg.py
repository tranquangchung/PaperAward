import json

P = "data/papers/ml/sparsevideogen-icml2025.json"
with open(P) as f:
    d = json.load(f)

def repl(obj, old, new, count=1):
    hits = [0]
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if isinstance(v, str) and old in v:
                    hits[0] += v.count(old)
                    o[k] = v.replace(old, new)
                else:
                    walk(v)
        elif isinstance(o, list):
            for i, v in enumerate(o):
                if isinstance(v, str) and old in v:
                    hits[0] += v.count(old)
                    o[i] = v.replace(old, new)
                else:
                    walk(v)
    walk(obj)
    assert hits[0] == count, f"{old!r}: found {hits[0]}, expected {count}"

# 1. metrics PSNR context: HunyuanVideo MInference is 23.157 (paper Table 1), not 22.451
repl(d, "22.451 (MInference)", "23.157 (MInference)")
# 2. self_check answer: same misattribution
repl(d, "22.451 on HunyuanVideo", "23.157 on HunyuanVideo")

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK")
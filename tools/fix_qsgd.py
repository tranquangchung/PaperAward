import json

P = "data/papers/ml/qsgd-neurips2017.json"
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


# Table 1 caption: paper reports end-to-end speedups on 8 GPUs (LSTM on 2), not 2/4/8/16
repl(
    d,
    "AN4, at 2, 4, 8, and 16 GPUs, matching",
    "AN4, end-to-end on 8 GPUs (LSTM on 2), matching",
)
# BN-Inception and VGG accuracies: paper Table 1 shows "-" (only projected speedups)
repl(d, "68.12%", "-")
repl(d, "68.14% (4-bit)", "-")
repl(d, "73.65%", "-")
repl(d, "73.75% (8-bit)", "-")
# Mark the two projected speedups explicitly (paper says "projected")
repl(d, "1.16x*", "1.16x (projected)")
repl(d, "2.25x*", "2.25x (projected)")

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK")
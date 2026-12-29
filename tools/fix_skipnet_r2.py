import json

PATH = 'data/papers/vision/skipnet-eccv2018.json'
d = json.load(open(PATH))

FIXES = [
    ("static compression (PFEC, LCCL)", "static compression (PEFC, LCCL)"),
    ("PFEC, LCCL (static compression)", "PEFC, LCCL (static compression)"),
    ("SACT/ACT/LCCL/PFEC", "SACT/ACT/LCCL/PEFC"),
    ("\\pi_\\theta(x, i) = P(G_i(x_i) = g_i)", "\\pi(x_i, i) = P(G_i(x_i) = g_i)"),
]

def walk(obj, old, new, count):
    if isinstance(obj, dict):
        for k, v in obj.items():
            obj[k] = walk(v, old, new, count)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            obj[i] = walk(v, old, new, count)
    elif isinstance(obj, str) and old in obj:
        count[0] += 1
        return obj.replace(old, new)
    return obj

for old, new in FIXES:
    c = [0]
    d = walk(d, old, new, c)
    assert c[0] == 1, f"expected 1 hit for {old!r}, got {c[0]}"
    print(f"OK {c[0]}x: {old[:45]!r}")

with open(PATH, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')
json.load(open(PATH))
print("rewritten + reloaded OK")
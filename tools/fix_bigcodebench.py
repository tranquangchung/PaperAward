import json

path = 'data/papers/ml/bigcodebench-iclr2025.json'
with open(path) as f:
    s = f.read()

pairs = [
    # 1. results_takeaways claim 2 evidence: 22.47 is failing solutions' inside-GT share, not "outside"
    (
        "Table 2: function calls inside ground truth pass 40.46% vs 22.47% outside; library calls inside pass 79.84% vs 20.16% outside.",
        "Table 2: function calls inside ground truth are 40.46% of passing solutions' calls vs 22.47% of failing ones; library usage inside ground truth is similar across outcomes, 79.84% pass vs 71.78% fail."
    ),
    # 2. Walkthrough mislabels 22.47% as outside-GT value
    (
        "tools inside GT pass 40.46%, outside GT only 22.47%",
        "function calls inside GT: 40.46% of passing solutions' calls vs 22.47% of failing ones"
    ),
    # 3. Table 6: DeepSeek-Chat V2 Random Pass@1/Pass@5 (paper: 0.482/0.596)
    (
        '"DeepSeek-Chat V2",\n     "0.494",\n     "0.494",\n     "—",\n     "—"',
        '"DeepSeek-Chat V2",\n     "0.494",\n     "0.494",\n     "0.482",\n     "0.596"'
    ),
    # 4. Table 6: CodeQwen1.5-Chat 7B Random Pass@1/Pass@5 (paper: 0.408/0.632)
    (
        '"CodeQwen1.5-Chat 7B",\n     "0.437",\n     "0.443",\n     "—",\n     "—"',
        '"CodeQwen1.5-Chat 7B",\n     "0.437",\n     "0.443",\n     "0.408",\n     "0.632"'
    ),
    # 5. Table 6: Dpsk-Coder-Ins 33B Random Pass@1/Pass@5 (paper: 0.491/0.687)
    (
        '"Dpsk-Coder-Ins 33B",\n     "0.511",\n     "0.511",\n     "—",\n     "—"',
        '"Dpsk-Coder-Ins 33B",\n     "0.511",\n     "0.511",\n     "0.491",\n     "0.687"'
    ),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
with open(path, 'w') as f:
    f.write(s)
print('OK')
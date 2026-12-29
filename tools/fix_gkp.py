import json

p = 'data/papers/nlp/gkp-acl2022.json'
raw = open(p).read()

fixes = [
    # E1: eq (1) latex - range 0..M with q_0 = q (paper line 197, eq 1)
    (r'"latex": "p_I(a \\mid q, K_q) \\propto \\max_{m \\in \\{1, \\ldots, M\\}} p_I(a \\mid q_m), \\quad q_m = [k_m \\| q]"',
     r'"latex": "p_I(a \\mid q, K_q) \\propto \\max_{0 \\leq m \\leq M} p_I(a \\mid q_m), \\quad q_0 = q, \\; q_m = [k_m \\| q]"'),
    # E1b: same eq inside method field
    (r'$$p_I(a \\mid q, K_q) \\propto \\max_{m \\in \\{1, \\ldots, M\\}} p_I(a \\mid q_m)$$',
     r'$$p_I(a \\mid q, K_q) \\propto \\max_{0 \\leq m \\leq M} p_I(a \\mid q_m)$$'),
    # E2: Table 3 zero-shot row - NumerSense testall, model T5-11b (vanilla row, paper lines 352/356)
    ('"NumerSense dev (zero-shot)",\n     "GPT-3",',
     '"NumerSense testall (zero-shot)",\n     "T5-11b",'),
    # E3: CSQA dev zero-shot model is T5-11b, not GPT-3 (caption: T5-11b is the zero-shot model)
    ('"CSQA dev (zero-shot)",\n     "GPT-3",',
     '"CSQA dev (zero-shot)",\n     "T5-11b",'),
    # E4: QASC comparison - 84.02 falls short of 90.06 gold retrieval (paper: "falls significantly short")
    ('GKP outperformed retrieval on QASC (84.02% vs. 70.41% for Wikipedia retrieval) and approached web-snippet retrieval on CSQA2 without needing Google.',
     'On QASC, generated knowledge (84.02%) falls significantly short of gold-fact retrieval (90.06%), while on CSQA2, GKP approaches web-snippet retrieval without needing Google search.'),
]

for old, new in fixes:
    assert raw.count(old) == 1, f'count={raw.count(old)} for {old[:60]!r}'
    raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w').write(raw)
print('OK: 5 fixes applied')
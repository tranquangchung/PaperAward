import json

P = 'data/papers/ml/denscov-icml2020.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    # 1. Paper says P&R "fail to meet the requirements" for ALL four necessary
    #    conditions (L66-69), not "two of the four".
    (r'fails two of the four necessary conditions',
     r'fails the four necessary conditions it sets out'),
    # 2. Density = (1/kM) sum over all fake/real pairs; the line divided by
    #    N (mean over real axis) instead of M.
    (r'density = inside.sum(axis=0).mean() / k   # Step 4: average hits per fake',
     r'density = inside.sum() / (k * len(Y))   # Step 4: total hits / (k*M)'),
    # 3. Recall CAPTURES sequential (gradual) mode dropping; it misses
    #    SIMULTANEOUS dropping (L937-942). The keyword had it backwards.
    (r'Share of real samples inside the fake manifold; misses gradual mode dropping.',
     r'Share of real samples inside the fake manifold; misses simultaneous mode dropping.'),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK: 3 replacements applied')
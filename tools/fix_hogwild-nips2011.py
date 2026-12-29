import json

p = 'data/papers/vision/hogwild-nips2011.json'
s = open(p).read()

pairs = [
    # rho is defined in the paper as a FRACTION (LaTeX: /|E|; prose: "maximum fraction
    # of edges that intersect any given edge"; table values 0.44 / 2.5e-3 / 2.6e-7 <= 1)
    ('the largest number of examples overlapping a given example',
     'the largest fraction of examples overlapping a given example'),
    ('how many examples overlap a given one',
     'what fraction of examples overlap a given one'),
    ('max number of examples overlapping a given example',
     'max fraction of examples overlapping a given example'),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'expected 1 occurrence, got {n}: {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(p, 'w').write(s)
print('OK')
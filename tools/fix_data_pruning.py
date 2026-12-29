import json

P = 'data/papers/ml/data-pruning-neurips2022.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    (r'its distance to the nearest cluster centroid',
     r'its cosine distance to the nearest cluster centroid'),
    (r'difficulty as distance to the nearest centroid',
     r'difficulty as cosine distance to the nearest centroid'),
    (r'Euclidean distance to nearest cluster centroid',
     r'cosine distance to nearest cluster centroid'),
    (r'10 supervised metrics',
     r'8 supervised metrics plus 2 prototype metrics'),
    (r'score each example by distance to its nearest cluster centroid',
     r'score each example by cosine distance to its nearest cluster centroid'),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK: 5 fixes applied')
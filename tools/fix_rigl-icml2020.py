import json

path = 'data/papers/ml/rigl-icml2020.json'
s = open(path).read()

pairs = [
    (r'Among the remaining active connections, pick the k with highest instantaneous gradient magnitude and activate new zero-initialized connections there.',
     r'Among the remaining inactive (zero-valued) connections, pick the k with the highest instantaneous gradient magnitude and activate them with zero-initialized weights.'),
    (r'ResNet-50 on ImageNet-2012, ERK distribution and pruning comparisons (Figure 2, left)',
     r'ResNet-50 on ImageNet-2012, ERK distribution and pruning comparisons (Figure 2, top-right)'),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old[:60]!r}'
    s = s.replace(old, new)

json.loads(s)
open(path, 'w').write(s)
print('OK')
import json

path = 'data/papers/vision/eil-eccv2018.json'
s = open(path).read()

pairs = [
    ("$p^{d}$ist", "$p^{dist}$"),
    ("$q^{d}$ist", "$q^{dist}$"),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(path, 'w').write(s)
print('OK')
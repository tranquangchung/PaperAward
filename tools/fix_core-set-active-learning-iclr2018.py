import json

p = 'data/papers/ml/core-set-active-learning-iclr2018.json'
s = open(p, encoding='utf-8').read()

pairs = [
    ("32x32-image datasets of 50k points", "32x32-image datasets"),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(p, 'w', encoding='utf-8').write(s)
print('OK')
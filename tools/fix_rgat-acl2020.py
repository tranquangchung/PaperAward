import json

p = 'data/papers/nlp/rgat-acl2020.json'
s = open(p).read()

pairs = [
    ("in 'so delicious were the noodles but terrible", "in 'so delicious was the noodles but terrible"),
]
for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count {n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(p, 'w').write(s)
print('OK')
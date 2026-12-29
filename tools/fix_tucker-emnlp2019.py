import json

path = 'data/papers/nlp/tucker-emnlp2019.json'
s = open(path).read()

# Paper Sec.4 Eq 2 defines the TuckER core as W in R^{d_e x d_r x d_e};
# the page used the generic-Tucker shape (d_e x d_e x d_r) in 7 places.
pairs = [
    (r'd_e \\times d_e \\times d_r', r'd_e \\times d_r \\times d_e', 4),
    ('d_e x d_e x d_r', 'd_e x d_r x d_e', 3),
]

for old, new, expected in pairs:
    n = s.count(old)
    assert n == expected, f'count={n} for {old!r} (expected {expected})'
    s = s.replace(old, new)

json.loads(s)
open(path, 'w').write(s)
print('OK')
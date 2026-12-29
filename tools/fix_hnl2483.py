import json

P = 'data/papers/nlp/hnl2483.json'
s = open(P, encoding='utf-8').read()

pairs = [
    ('"venue": "ACL 2023"', '"venue": "Findings of ACL 2024"'),
    ('"conference": "ACL"', '"conference": "Findings of ACL"'),
    ('"year": 2023', '"year": 2024'),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count {n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK')
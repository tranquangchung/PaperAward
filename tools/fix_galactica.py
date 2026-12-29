import json
path = 'data/papers/nlp/galactica-arxiv2022.json'
s = open(path).read()
pairs = [
    ("106 billion tokens drawn from eight sources", "106 billion tokens drawn from seven sources"),
    ("Collect 106B tokens from eight scientific sources", "Collect 106B tokens from seven scientific sources"),
]
for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)
json.loads(s)
open(path, 'w').write(s)
print('OK')
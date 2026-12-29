import json

PATH = 'data/papers/ml/l2l-neurips2016.json'

PAIRS = [
    (
        "49,152-parameter neural-art tasks",
        "12,288-parameter neural-art tasks",
    ),
]

s = open(PATH, encoding='utf-8').read()
for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'expected 1 occurrence, got {n}: {old!r}'
    s = s.replace(old, new)
json.loads(s)
open(PATH, 'w', encoding='utf-8').write(s)
print('OK')
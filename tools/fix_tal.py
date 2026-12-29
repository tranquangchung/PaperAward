import json

p = 'data/papers/nlp/time-aware-lm-tacl2022.json'
raw = open(p, encoding='utf-8').read()

fixes = [
    (
        'the Temporal-minus-Uniform gap widens from +0.8 at Small to +2.1 at XXL on TEMPLAMA',
        'the Temporal-minus-Uniform gap widens from -0.2 at Small to +2.1 at XXL on TEMPLAMA',
    ),
    (
        'adaptation avoids catastrophic forgetting at 1/30 the compute',
        'adaptation avoids catastrophic forgetting at 1/6 the compute',
    ),
]

for old, new in fixes:
    assert raw.count(old) == 1, 'NOT UNIQUE/MISSING: ' + old[:60]
    raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w', encoding='utf-8').write(raw)
print('OK: %d fixes applied' % len(fixes))
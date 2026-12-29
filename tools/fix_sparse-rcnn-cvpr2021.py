import json

path = 'data/papers/vision/sparse-rcnn-cvpr2021.json'
s = open(path).read()

pairs = [
    (
        "6 stages saturate (21.7 → 36.2 → 39.9 → 42.3 → ... → 45.0 at 12 stages)",
        "6 stages saturate (21.7 → 36.2 → 39.9 → 42.3; 12 stages slip back to 41.6)",
    ),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(path, 'w').write(s)
print('OK')
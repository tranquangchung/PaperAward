import json

P = 'data/papers/vision/feature-reweighting-iccv2019.json'
s = open(P, encoding='utf-8').read()

pairs = [
    # Paper trains on VOC 07 AND 12 train/val sets (paper sec: experiments setup)
    ('base detector on VOC 2007 (train/val) with VOC 2007 test',
     'base detector on VOC 2007+2012 (train/val) with VOC 2007 test'),
    # 47.2 vs 41.6 / 14.8 is not "double"; just state the ordering
    ('softmax calibration is worth double the binary variants on novel classes.',
     'softmax calibration beats both binary variants on novel classes.'),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK')
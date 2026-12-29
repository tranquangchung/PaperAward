import json

path = 'data/papers/vision/dn-detr-cvpr2022.json'
with open(path, encoding='utf-8') as f:
    raw = f.read()

pairs = [
    ('shift the center by up to 0.4 of the box width',
     'shift the center by up to 0.2 of the box width'),
    ('reach 40 AP in 20 epochs, vs 40 for DAB-DETR',
     'reach 40 AP in 20 epochs, vs 40 epochs for DAB-DETR'),
]
for old, new in pairs:
    assert raw.count(old) == 1, old
    raw = raw.replace(old, new)

json.loads(raw)
with open(path, 'w', encoding='utf-8') as f:
    f.write(raw)
print('OK')
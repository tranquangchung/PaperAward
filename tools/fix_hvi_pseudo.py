import json
p = 'data/papers/vision/hvi-cvpr2025.json'
raw = open(p).read()
old = 'k / np.sqrt(np.sin(np.pi * Imax / 2) + eps)'
new = '(np.sin(np.pi * Imax / 2) + eps) ** (1.0 / k)'
assert raw.count(old) == 1, raw.count(old)
raw = raw.replace(old, new)
json.loads(raw)
open(p, 'w').write(raw)
print('edited')
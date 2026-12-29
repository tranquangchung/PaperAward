import json
p = 'data/papers/vision/enhancenet-iccv2017.json'
s = open(p).read()
old = 'orientations can not be distinguished anymore'
new = 'orientations cannot be distinguished anymore'
n = s.count(old)
assert n == 1, f'expected 1 occurrence, got {n}'
open(p, 'w').write(s.replace(old, new))
json.load(open(p))
print('FIXED: can not -> cannot')
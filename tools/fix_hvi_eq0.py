import json
p = 'data/papers/vision/hvi-cvpr2025.json'
raw = open(p).read()
old = r'\\frac{k}{\\sqrt{\\sin\\left(\\frac{\\pi I_{max}(x)}{2}\\right) + \\varepsilon}}'
new = r'\\sqrt[k]{\\sin\\left(\\frac{\\pi I_{max}(x)}{2}\\right) + \\varepsilon}'
assert raw.count(old) == 1, raw.count(old)
raw = raw.replace(old, new)
json.loads(raw)
open(p, 'w').write(raw)
print('edited')
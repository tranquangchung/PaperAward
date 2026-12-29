import json
p = 'data/papers/nlp/mem-gallery-acl2026.json'
s = open(p).read()
pairs = [
    ("It benchmarks 13 memory systems on three backbones including Qwen2.5-VL-7B.",
     "It benchmarks 13 memory systems on four backbones including Qwen2.5-VL-7B."),
]
for old, new in pairs:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
json.loads(s)
open(p, 'w').write(s)
print('OK')

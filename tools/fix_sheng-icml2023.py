import json

p = 'data/papers/ml/sheng-icml2023.json'
s = open(p).read()

pairs = [
    # experiments: paper (lines 830-832) says 40x higher throughput w/o compression
    # at 5000s latency; 69x is the table ratio but NOT latency-matched -> drop the claim
    ('69x the baselines at matched latency', '69x the baselines'),
    # read_next: broken slug; real file is data/papers/nlp/gptq-iclr2023.json
    ('gptq-icml2023', 'gptq-iclr2023'),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'expected 1 occurrence, got {n}: {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(p, 'w').write(s)
print('OK')
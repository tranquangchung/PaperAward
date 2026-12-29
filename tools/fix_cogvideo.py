import json

P = 'data/papers/ml/cogvideo-arxiv2022.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    ("Figure 6 shows initialized models descending from ~3.5 while the random one starts near 6.25.",
     "Figure 6 shows the initialized model descending from ~3.7 to ~3.5 while the random one starts near 6.25."),
    ("the CogView-initialized run descends from ~3.5 to ~3.4;",
     "the CogView-initialized run descends from ~3.7 to ~3.5;"),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK')
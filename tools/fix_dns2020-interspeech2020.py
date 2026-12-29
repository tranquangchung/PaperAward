import json

PATH = 'data/papers/speech/dns2020-interspeech2020.json'
PAIRS = [
    # key_equations dMOS symbol: 3.01 is the Phase-1/dev noisy MOS (Table 2);
    # the blind set (Table 3) noisy overall is 2.85.
    ("before enhancement (3.01 overall on the blind set)",
     "before enhancement (2.85 overall on the blind set)"),
]

with open(PATH) as f:
    s = f.read()
for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)
json.loads(s)
with open(PATH, 'w') as f:
    f.write(s)
print('OK')
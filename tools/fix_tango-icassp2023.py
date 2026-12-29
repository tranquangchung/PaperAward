import json

path = 'data/papers/speech/tango-icassp2023.json'
s = open(path, encoding='utf-8').read()

pairs = [
    (
        'Trained on AudioCaps alone, it beats larger-data AudioLDM on every objective metric.',
        'Trained on AudioCaps alone, it significantly beats the direct AudioLDM-L baseline and matches or beats the AudioLDM-*-FT models trained on ~63x larger data.',
    ),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'expected 1 occurrence, got {n}: {old[:60]!r}'
    s = s.replace(old, new)

json.loads(s)
open(path, 'w', encoding='utf-8').write(s)
print('OK')
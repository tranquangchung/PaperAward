import json

path = 'data/papers/nlp/memory-os-ai-agent-emnlp2025.json'
raw = open(path, encoding='utf-8').read()

fixes = [
    (
        '"Heat = visits + pages + recency; above τ=5 promote to LPM, reset engagement."',
        '"Heat = visits + interaction length + recency; above τ=5 promote to LPM, reset engagement."',
    ),
]

for old, new in fixes:
    assert raw.count(old) == 1, 'pattern not unique/found: ' + old[:60]
    raw = raw.replace(old, new)

json.loads(raw)  # sanity
open(path, 'w', encoding='utf-8').write(raw)
print('OK, wrote', path)
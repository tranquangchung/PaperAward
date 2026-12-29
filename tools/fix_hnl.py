import json

p = 'data/papers/nlp/hnl3375.json'
raw = open(p, encoding='utf-8').read()

old = 'SST-2 (two-class sentiment, 66.9k train)'
new = 'SST-2 (two-class sentiment, 6.9k train)'
assert raw.count(old) == 1, 'NOT UNIQUE/MISSING'
raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w', encoding='utf-8').write(raw)
print('OK: 1 fix applied')
import json

p = 'data/papers/vision/neural-voice-puppetry-eccv2020.json'
raw = open(p).read()

old = 'confidences range from 1.856 to 9.190 across all source/target language pairs'
new = 'confidences range from 1.856 to 6.505 across all source/target language pairs'
assert raw.count(old) == 1, raw.count(old)
assert raw.count('"-1/9.190"') == 1  # table cell stays untouched
raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w').write(raw)
print('OK: 1 fix applied')
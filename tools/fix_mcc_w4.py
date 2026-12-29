import json

p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
w = d['walkthrough'][4]
w['what'] = r'Divide each column of $\hat{Z}$ by its sum to get $\tilde{C}$.'
assert w['what'].count('$') == 4, repr(w['what'])
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
print(repr(w['what']))
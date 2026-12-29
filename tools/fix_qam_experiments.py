import json

P = 'data/papers/ml/qam-iclr2026.json'
with open(P) as f:
    d = json.load(f)

t = d['experiments']

old1 = 'QAM scores 44 against 38 for the best baseline (DSRL)'
new1 = 'QAM scores 44 against 40 for the best baseline (ReBRAC)'
assert old1 in t, 'target1 missing'
t = t.replace(old1, new1, 1)

old2 = 'QSM beats it only on humanoidmaze-large-style locomotion'
new2 = 'QSM beats it only on antmaze-giant'
assert old2 in t, 'target2 missing'
t = t.replace(old2, new2, 1)

d['experiments'] = t

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print('OK')
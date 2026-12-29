import json

p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
w = d['walkthrough']

w[0]['what'] = (
    r'Source batch (labeled) and target batch (unlabeled) pass through the feature '
    r'extractor $F$ and classifier $G$; source logits feed ordinary cross-entropy.'
)
w[1]['what'] = (
    r'Target logits become probabilities $\hat{Z}$ with temperature $T = 1$ '
    r'(vanilla softmax).'
)
w[2]['what'] = (
    r'Entropy $H$ per example; weights $W_{ii} \propto 1 + \exp(-H)$, '
    r'normalized to sum to $B$.'
)

for i in (0, 1, 2):
    s = w[i]['what']
    assert s.count('$') % 2 == 0, f'step {i} has odd number of $'
    print(i, s)

json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
print('OK')
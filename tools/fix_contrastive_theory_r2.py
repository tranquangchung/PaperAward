import json

P = 'data/papers/ml/contrastive-theory-icml2019.json'
d = json.load(open(P))
n = 0

def rep(container, key, old, new):
    global n
    s = container[key]
    assert isinstance(s, str), key
    c = s.count(old)
    assert c == 1, f'count={c} for {old[:60]!r}'
    container[key] = s.replace(old, new)
    n += 1

# 1. method para6: overclaim "rising then falling" -> paper's actual claim
rep(d, 'method',
    'Figure 2(a) and (b) show accuracy rising then falling in $k$, matching the prediction.',
    'Figure 2(a) and (b) show that adding more negatives stops helping after a point, matching the prediction.')

# 2. experiments: "non-monotone in k" -> "stops helping after a point"
rep(d, 'experiments',
    'accuracy is non-monotone in k',
    'adding more negatives stops helping after a point')

# 3. results_takeaways #2 claim + evidence
rep(d['results_takeaways'][1], 'claim',
    'Accuracy is non-monotone in the number of negatives k.',
    'Adding more negatives stops helping after a point.')
rep(d['results_takeaways'][1], 'evidence',
    "CIFAR-100 and Wiki-3029 accuracy rises then falls as k grows, exactly where collision theory predicts negatives start sharing the positive's class.",
    "In Figure 2(a)-(b), raising k stops improving accuracy after a point - exactly where collision theory predicts negatives start sharing the positive's class.")

json.dump(d, open(P, 'w'), indent=2, ensure_ascii=False)
open(P, 'a').write('\n')
json.load(open(P))
print('fixes applied:', n)
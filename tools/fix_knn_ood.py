import json

p = 'data/papers/ml/knn-ood-icml2022.json'
d = json.load(open(p))

cap = d['results_tables'][0]['caption']
old = "ID ACC 94.21 (CE models) and 95.07 (SupCon models)."
new = "ID ACC 94.21 for CE models except GODIN (93.64), and 95.07 for SupCon models except CSI (94.38)."
assert cap.count(old) == 1, repr(cap)
d['results_tables'][0]['caption'] = cap.replace(old, new)

with open(p, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')
print('ok')
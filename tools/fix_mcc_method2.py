import json
p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
m = d['method']
reps = [
    ('C_jj′ = ŷ_·j^T ŷ_·j′, where ŷ_·j stacks',
     r'$C_{jj^{\prime}} = \hat{y}_{\cdot j}^{T} \hat{y}_{\cdot j^{\prime}}$, where $\hat{y}_{\cdot j}$ stacks'),
    ('the entropy H(ŷ_i·) = −Σ_j Ẑ_ij log Ẑ_ij (Eq. 3)',
     r'the entropy $H(\hat{y}_{i\cdot}) = -\sum_{j} \hat{Z}_{ij} \log \hat{Z}_{ij}$ (Eq. 3)'),
    ('Given a feature extractor F and classifier G',
     r'Given a feature extractor $F$ and classifier $G$'),
]
for a, b in reps:
    if a not in m:
        print('MISS:', a[:60])
    m = m.replace(a, b)
d['method'] = m
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
print('done')
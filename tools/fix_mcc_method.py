import json
p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
m = d['method']
reps = [
    ('Ẑ_ij = exp(Z_ij/T) / Σ_j′ exp(Z_ij′/T)',
     r'$\hat{Z}_{ij} = \exp(Z_{ij}/T) / \sum_{j^{\prime}} \exp(Z_{ij^{\prime}}/T)$'),
    ('W_ii = B(1 + exp(−H(ŷ_i·))) / Σ_i′ (1 + exp(−H(ŷ_i′·)))',
     r'$W_{ii} = B\left(1 + \exp(-H(\hat{y}_{i\cdot}))\right) / \sum_{i^{\prime}} \left(1 + \exp(-H(\hat{y}_{i^{\prime}\cdot}))\right)$'),
    ('C_jj′ = ŷ_·j^T W ŷ_·j′',
     r'$C_{jj^{\prime}} = \hat{y}_{\cdot j}^{T} W \hat{y}_{\cdot j^{\prime}}$'),
    ('C̃_jj′ = C_jj′ / Σ_j″ C_jj″',
     r'$\tilde{C}_{jj^{\prime}} = C_{jj^{\prime}} / \sum_{j^{\prime\prime}} C_{jj^{\prime\prime}}$'),
    ('L_MCC(Ŷ_t) = (1/|C|) Σ_j Σ_{j′≠j} |C̃_jj′|',
     r'$L_{\mathrm{MCC}}(\hat{Y}_t) = (1/|C|) \sum_{j} \sum_{j^{\prime} \neq j} \lvert \tilde{C}_{jj^{\prime}} \rvert$'),
    ('Because nothing in L_MCC references', 'Because nothing in $L_{\\mathrm{MCC}}$ references'),
]
for a, b in reps:
    if a not in m:
        print('MISS:', a[:50])
    m = m.replace(a, b)
d['method'] = m
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
print('done')
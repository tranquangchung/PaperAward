import json

P = 'data/papers/ml/dnn-overparam-icml2019.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    (r'both converging in $\\tilde{O}(\\mathrm{poly}(n,L,d)/\\delta^2 \\cdot \\log \\varepsilon^{-1})$',
     r'converging in $\\tilde{O}(\\mathrm{poly}(n,L,d)/\\delta^2 \\cdot \\log \\varepsilon^{-1})$ and $\\tilde{O}(\\mathrm{poly}(n,L)/\\delta^2 \\cdot \\log \\varepsilon^{-1})$, respectively'),
    ('Appendices A-B contain the landscape visualizations for ResNets and noisy labels.',
     'Appendix Figures 2-7 contain the landscape visualizations for ResNets, VGG19 and noisy labels; Appendices A-C contain the proofs for arbitrary losses, CNNs and ResNets.'),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK')
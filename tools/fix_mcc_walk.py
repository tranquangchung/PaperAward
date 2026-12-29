import json
p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
w = d['walkthrough']
w[3]['what'] = (
    r'$C_{jj^{\prime}} = \hat{y}_{\cdot j}^{T} W\, \hat{y}_{\cdot j^{\prime}}$:'
    r' how often examples get probability mass on class $j$ and class $j^{\prime}$ simultaneously.'
)
w[5]['what'] = r'$L_{\mathrm{MCC}} = \frac{1}{|C|} \sum_{j \neq j^{\prime}} \lvert \tilde{C}_{jj^{\prime}} \rvert$.'
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
print(w[3]['what'][:60])
print(w[5]['what'][:60])
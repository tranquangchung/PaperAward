import json
p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
t = d['toy_example']
t = t.replace(
    'Correlation C_car,truck = 0.9·0.1 + 0.6·0.4 + 0.1·0.9 + 0.1·0.8 = 0.50,',
    r'Correlation $C_{\mathrm{car,truck}} = 0.9 \cdot 0.1 + 0.6 \cdot 0.4 + 0.1 \cdot 0.9 + 0.1 \cdot 0.8 = 0.50$',
)
t = t.replace(
    'C̃_car,truck = 0.50/2.12 ≈ 0.24 and C̃_truck,car = 0.50/1.69 ≈ 0.30.',
    r'$\tilde{C}_{\mathrm{car,truck}} = 0.50/2.12 \approx 0.24$ and $\tilde{C}_{\mathrm{truck,car}} = 0.50/1.69 \approx 0.30$.',
)
t = t.replace('Loss = (0.24 + 0.30)/3 ≈ 0.18', r'Loss $= (0.24 + 0.30)/3 \approx 0.18$')
assert 'C_car,truck' not in t and 'C̃' not in t
d['toy_example'] = t
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
print('ok')
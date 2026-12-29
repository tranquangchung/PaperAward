import json

path = 'data/papers/ml/transfusion-iclr2025.json'
raw = open(path, encoding='utf-8').read()

fixes = [
    # Fix 1: footnote 7 (L295): "We replace the U-Net's AdaLayerNorm with regular layer norm in our implementation."
    ('a small U-Net of down/up blocks with AdaLayerNorm can take over',
     'a small U-Net of down/up blocks can take over'),
    # Fix 2: L544-546: "limiting the diffusion noise to a maximum of t = 500 (half of the noise schedule)"
    # t<=500 of 1000 is the LESS noisy half; "noisier first half" inverts the direction.
    ('limiting the sampled diffusion timesteps to the noisier first half of the schedule improves captioning',
     'limiting the sampled diffusion timesteps to a maximum of $t = 500$ of 1000 improves captioning'),
]

for old, new in fixes:
    assert raw.count(old) == 1, f'count!=1 for: {old[:60]}'
    raw = raw.replace(old, new)

json.loads(raw)  # validity check
open(path, 'w', encoding='utf-8').write(raw)
print('OK: 2 fixes applied, JSON valid')
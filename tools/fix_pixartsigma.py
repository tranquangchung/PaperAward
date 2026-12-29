import json

p = 'data/papers/vision/pixart-sigma-eccv2024.json'
raw = open(p, encoding='utf-8').read()

fixes = [
    # Fix 1a: caption — Table 3d is train/test latency, not "training time per image"
    (r'"caption": "Training time per image with and without KV token compression (Table 3d).",',
     r'"caption": "Training and test latency across resolutions with KV token compression (Table 3d).",'),
    # Fix 1b: columns — match Table 3d headers (ablation.tex:77-78)
    (r'"Time without (s)",',
     r'"Train Latency (s/Iter@32BS)",'),
    (r'"Time with (s)"',
     r'"Test Latency (s/Img)"'),
    # Fix 2: takeaway evidence mixes columns (191=train@4K R1, 60=test@4K R4)
    (r'At 4K, ratio 4 drops per-image time from 191s to 60s;',
     r'At 4K, ratio 4 cuts training latency from 191s to 125s per iteration and test latency from 91s to 60s per image;'),
]

for old, new in fixes:
    n = raw.count(old)
    assert n == 1, f'count={n} for {old[:60]}'
    raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w', encoding='utf-8').write(raw)
print('OK: 4 fixes applied')
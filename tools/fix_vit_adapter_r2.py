#!/usr/bin/env python3
"""Round-2 fixes for data/papers/ml/vit-adapter-iclr2023.json (takeaways only)."""
import json

PATH = 'data/papers/ml/vit-adapter-iclr2023.json'
d = json.load(open(PATH))

tk = d['results_takeaways']
assert isinstance(tk, list) and len(tk) == 3


def rep(container, key, old, new):
    v = container[key]
    assert isinstance(v, str), key
    assert v.count(old) == 1, (key, old)
    container[key] = v.replace(old, new)


# [0] numbers come from paper Table 1 (Cascade Mask R-CNN), not Table 2
rep(tk[0], 'source', 'Paper Table 2', 'Paper Table 1')
# [0] main experiments fine-tune the ViT end-to-end; only the VPT comparison freezes it
rep(tk[0], 'claim', 'A frozen plain ViT becomes', 'A plain ViT becomes')
# [1] paper uses Uni-Perceiver (Zhu et al., 2021) MM weights, never Florence
rep(tk[1], 'evidence', 'Florence multi-modal weights',
    'Uni-Perceiver multi-modal weights')
# [1] paper says MM gains are "difficult for vision-specific models like Swin"
rep(tk[1], 'evidence', 'Swin-B cannot use them at all.',
    'using them with Swin-B is difficult.')

with open(PATH, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

d2 = json.load(open(PATH))
for i, t in enumerate(d2['results_takeaways'][:2]):
    print(i, t['claim'], '|', t['evidence'], '|', t['source'])
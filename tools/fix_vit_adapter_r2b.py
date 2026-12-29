#!/usr/bin/env python3
"""Round-2 fixes for vit-adapter-iclr2023 (method field, batch 2)."""
import json

PATH = 'data/papers/ml/vit-adapter-iclr2023.json'
with open(PATH) as f:
    d = json.load(f)

n = [0]

def rep(container, key, old, new):
    s = container[key]
    assert isinstance(s, str), key
    c = s.count(old)
    assert c == 1, f'{key}: {c} matches for {old!r}'
    container[key] = s.replace(old, new)
    n[0] += 1
    print(f'OK #{n[0]}: replaced in {key!r}')

m = d

# 1) Cascade numbers cited as Table 2 are actually Table 1
rep(m, 'method',
    'Under Cascade Mask R-CNN with the 3x + MS schedule (Table 2)',
    'Under Cascade Mask R-CNN with the 3x + MS schedule (Table 1)')

# 2) "wins under Mask R-CNN 1x, ATSS, and GFL" overstated: under ATSS/GFL it
#    beats Swin-T and plain ViT but sits just below PVTv2-B2 (49.6<49.9, 50.0<50.2)
rep(m, 'method',
    'The same adapter also wins under Mask R-CNN 1x, ATSS, and GFL.',
    'The same adapter also leads over the plain ViT baseline under Mask R-CNN 1x, ATSS, and GFL, where PVTv2-B2 stays slightly ahead.')

# 3) Florence -> Uni-Perceiver (paper cites Zhu et al., 2021)
rep(m, 'method',
    'initialized from Florence multi-modal pre-training (image, text, video)',
    'initialized from Uni-Perceiver multi-modal pre-training (image, text, video)')

# 4) Soften "structurally cannot access": paper says gains are "difficult for
#    vision-specific models like Swin" (Swin-B Multi-Modal = N/A in Table 4)
rep(m, 'method',
    'a gain that Swin-B structurally cannot access because its backbone was never a generic token mixer.',
    'a gain that is difficult for Swin-B to realize - in the paper Table 4 its multi-modal entry is marked N/A - since its backbone was never a generic token mixer.')

# 5) Intro claim: vision-specific models beat plain ViT by 2-4 AP only on
#    object detection; on ADE20K IN-1K plain ViT-S (44.6) actually beats Swin-T (41.5)
rep(m, 'method',
    'and they beat plain ViT on these tasks by 2-4 AP points.',
    'and on object detection they beat plain ViT by 2-4 AP points.')

with open(PATH, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

with open(PATH) as f:
    json.load(f)
print('JSON re-parse OK,', n[0], 'fixes applied')
import json

p = 'data/papers/vision/gs-lrm-eccv2024.json'
raw = open(p, encoding='utf-8').read()

fixes = [
    # 1. fig1 caption: paper line 49 "from Sora [43] with"
    (r'from Sora with the prompt',
     r'from Sora [43] with the prompt'),
    # 2. fig3 caption: paper line 301 "Triplane-LRM [32]. The 4-view"
    (r'''"caption": "Fig. 3: Visual comparisons to Instant3D's Triplane-LRM. The 4-view''',
     r'''"caption": "Fig. 3: Visual comparisons to Instant3D's Triplane-LRM [32]. The 4-view'''),
    # 3. fig5 caption: paper lines 377-378 "baseline pixel-Splat [8]. We can observe"
    (r'baseline pixelSplat. We can observe',
     r'baseline pixelSplat [8]. We can observe'),
    # 4. fig8 caption: paper line 478 "model [43] (Prompt: drone view"
    (r'''"caption": "Fig. 8: Text-to-scene result. We take the generated video from the Sora text-to-video model (Prompt:''',
     r'''"caption": "Fig. 8: Text-to-scene result. We take the generated video from the Sora text-to-video model [43] (Prompt:'''),
    # 5. fig1 what_to_see dangling paren closed (line 392; caption on 393 is paper text, keep)
    (r'generated scene images (bottom right,",',
     r'generated scene images (bottom right).",'),
]

for old, new in fixes:
    n = raw.count(old)
    assert n == 1, f'count={n} for {old[:60]!r}'
    raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w', encoding='utf-8').write(raw)
print('OK: 5 fixes applied')
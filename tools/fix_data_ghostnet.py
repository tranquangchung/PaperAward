import json

P = 'data/papers/vision/ghostnet-cvpr2020.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    (
        "The Ghost bottleneck (G-bneck, Figure 3) keeps the MobileNetV3 bottleneck shape: "
        "an expansion pointwise convolution, then computation, then a compressing pointwise "
        "convolution, then a shortcut. In the G-bneck, both computation stages are Ghost modules, "
        "and the primary convolutions inside them are pointwise.",
        "The Ghost bottleneck (G-bneck, Figure 3) consists of two stacked Ghost modules: the "
        "first acts as an expansion layer that increases the number of channels, the second "
        "reduces the channels to match the shortcut path, so the block resembles the basic "
        "residual block of ResNet. Inside each Ghost module the primary convolution is pointwise, "
        "for efficiency.",
    ),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK')
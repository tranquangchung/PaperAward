import json

path = 'data/papers/vision/bisenet-eccv2018.json'
with open(path) as f:
    s = f.read()

pairs = [
    (
        "The paper adapts Xception into Xception39: stages are dropped and the first block's stride reduced so the model downsamples faster and has fewer parameters.",
        "The paper adopts a modified Xception model, Xception39, as the Context Path backbone - a lightweight model that down-samples quickly to provide a large receptive field.",
    ),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
with open(path, 'w') as f:
    f.write(s)
print('OK')
import json

P = 'data/papers/vision/adda-cvpr2017.json'
raw = open(P).read()

FIXES = [
    # 1. experiments: paper claims pillow over-prediction ONLY ("majority of the dataset"),
    #    never night stand (source line ~636).
    (
        r"the source-only model predicts pillow or night stand for nearly everything (pillow accuracy 0.587)",
        r"the source-only model incorrectly predicts pillow for the majority of the dataset (abnormally high pillow accuracy 0.587)",
    ),
    # 2. walkthrough step 5: paper reserves "minimax" for gradient reversal (eq 6);
    #    ADDA's eq-9 loss is the inverted-label GAN loss.
    (
        r"The minimax mapping loss is minimized with respect to the target encoder only",
        r"The inverted-label GAN mapping loss is minimized with respect to the target encoder only",
    ),
    # 3. walkthrough step 2: copy init does not make ADDA discriminative - that is the
    #    base-model slot. Drop the false causal clause.
    (
        r"This copy initialization is what makes ADDA discriminative rather than generative: no images are synthesized.",
        r"ADDA is discriminative rather than generative: no images are synthesized.",
    ),
]

for old, new in FIXES:
    n = raw.count(old)
    assert n == 1, f"expected 1 occurrence, got {n}: {old[:60]!r}"
    raw = raw.replace(old, new)

json.loads(raw)
open(P, 'w').write(raw)
print("OK: 3 fixes applied")
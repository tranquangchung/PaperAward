import json

PATH = "data/papers/nlp/decomposable-attn-emnlp2016.json"

PAIRS = [
    (
        r"while LSTM baselines used $d \\geq 300$)",
        r"while the LSTM-with-attention baseline used $d = 100$)",
    ),
]

s = open(PATH).read()
for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f"count={n} for {old!r}"
    s = s.replace(old, new)

json.loads(s)
open(PATH, "w").write(s)
print("OK")
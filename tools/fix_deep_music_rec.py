import pathlib

path = pathlib.Path("data/papers/ml/deep-music-rec-nips2013.json")
text = path.read_text(encoding="utf-8")

PAIRS = [
    (
        "Evaluation is performed on a set of dedicated test songs, with counts stated per experimental setting.",
        "Evaluation is performed on a set of dedicated test songs: 1,881 songs in the subset setting and 46,728 songs at full scale.",
    ),
]

for old, _new in PAIRS:
    n = text.count(old)
    assert n == 1, f"expected 1 occurrence, found {n}: {old[:60]!r}"

for old, new in PAIRS:
    text = text.replace(old, new)

path.write_text(text, encoding="utf-8")
print(f"OK: {len(PAIRS)} fix(es) applied")
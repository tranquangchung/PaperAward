import json, sys

PATH = "data/papers/speech/hybrid-demucs-arxiv2021.json"

FIXES = [
    # (old, new, expected_count)
    ("complex-as-Cauchy (CaC)",
     "complex-as-channels (CaC)",
     1),
    ("Compressed residual branches add dilated convolutions, BiLSTMs, and local attention inside every encoder layer.",
     "Compressed residual branches add dilated convolutions inside every encoder layer, and the two innermost layers also add a BiLSTM and local attention.",
     1),
    ("and vocals (7.97 vs 7.79); KUIELAB stayed ahead on other (5.63 vs 5.19)",
     "and vocals over Music_AI (7.97 vs 7.79); KUIELAB still leads on vocals (8.90 vs 7.97) and on other (5.63 vs 5.19)",
     1),
    ("Cheap parallel conv, LSTM, attention blocks inside each encoder layer.",
     "Cheap parallel conv blocks in each encoder layer; the innermost two also add LSTM and attention.",
     1),
    ("Complex as an image:",
     "Complex as channels:",
     1),
]

raw = open(PATH, encoding="utf-8").read()
for old, new, expected in FIXES:
    n = raw.count(old)
    if n != expected:
        print(f"ABORT: expected {expected} occurrences of {old!r}, found {n}")
        sys.exit(1)
    raw = raw.replace(old, new)

json.loads(raw)  # validity check
open(PATH, "w", encoding="utf-8").write(raw)
print("OK: 5 fixes applied; JSON valid")
import json

p = "data/papers/vision/pkinet-cvpr2024.json"
raw = open(p, encoding="utf-8").read()

fixes = [
    ("and 60 on HRSC2016, with 36-epoch schedules noted for some detectors;",
     "and 60 on HRSC2016 and 36 on DIOR-R;"),
    ("+2.52 over LSKNet",
     "+2.52 over the ResNet-50 baseline (78.39 vs 75.87)"),
    ("PKINet-T beats ResNet-50 with 36.7% of its parameters and 59.6% of its compute",
     "PKINet-T beats ResNet-18 by 3.67 mAP with 36.7% of its parameters and 59.6% of its compute"),
]
for old, new in fixes:
    n = raw.count(old)
    assert n == 1, f"count={n} for {old!r}"
    raw = raw.replace(old, new)

json.loads(raw)  # validity check
open(p, "w", encoding="utf-8").write(raw)
print("OK: 3 fixes applied, JSON valid")
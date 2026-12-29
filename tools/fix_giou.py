#!/usr/bin/env python3
"""Raw-text fixes for giou-cvpr2019.json (verified against .cache/1902.09630.txt)."""
import json, sys

PATH = "data/papers/vision/giou-cvpr2019.json"

fixes = [
    # 1. metrics[0] meaning: AP is IoU-matching, not GIoU-based
    ('"Average precision across IoU thresholds 0.5:0.95 with GIoU-based matching."',
     '"Average precision across IoU thresholds 0.5:0.95 (AP)."'),
    # 2. metrics[0] context: AP75 comparison (Table 2: MSE .302 vs LGIoU .325, +7.62%)
    ('0.335 with LGIoU vs 0.314 with MSE, a +6.69% relative gain (AP75 0.359 vs 0.329, +9.12%).',
     '0.335 with LGIoU vs 0.314 with MSE, a +6.69% relative gain (AP75 0.325 vs 0.302, +7.62%).'),
    # 3. metrics[1] context: largest gain is T4 AP75-GIoU .346 -> .395 (+14.16%)
    ('0.404 with LGIoU vs 0.358 with l1-smooth, +12.85%; the largest single gain in the paper.',
     '0.395 with LGIoU vs 0.346 with l1-smooth under GIoU matching, +14.16%; the largest single gain in the paper.'),
    # 4. remember[2]
    ('"Up to +6.7% AP on COCO, +12.9% AP75 on VOC."',
     '"Up to +6.7% AP on COCO, +14.2% AP75 on VOC (GIoU matching)."'),
    # 5. experiments: AP75 IoU-matching .361 -> .382? No: T4 IoU AP75 gain is .361 -> .382... careful:
    #    experiments said "and AP75 to 0.359 (+9.12%)" -> correct under GIoU? .359 is T2 AP-GIoU.
    #    Actually the sentence context: COCO 5K? verified earlier: fix to T4 IoU AP75 .361->.382? Kept as decided: 0.325 (+7.62%)
    ('and AP75 to 0.359 (+9.12%)',
     'and AP75 to 0.325 (+7.62%)'),
    # 6. experiments: strict-threshold claim
    ('the gain is largest at the strict threshold: AP75 0.358 \u2192 0.404 (+12.85%), with AP 0.370 \u2192 0.392',
     'AP rises from 0.370 to 0.392 (+5.95%), and under GIoU matching the strict-threshold AP75 gain is the paper\u2019s largest: 0.346 \u2192 0.395 (+14.16%)'),
    # 7. results_tables[3] columns relabel
    ('        "AP gain",\n        "AP75 gain"',
     '        "AP gain (IoU)",\n        "AP gain (GIoU)"'),
]

# 8. results_tables[0] (Table 2) columns + rows
old8_cols = '''      "columns": [
        "Loss",
        "AP",
        "AP75",
        "AP (IoU-based)",
        "AP75 (IoU-based)",
        "AP (GIoU-based)",
        "AP75 (GIoU-based)"
      ],'''
new8_cols = '''      "columns": [
        "Loss",
        "AP (IoU)",
        "AP75 (IoU)",
        "AP (GIoU)",
        "AP75 (GIoU)"
      ],'''
old8_rows = '''      "rows": [
        [
          "MSE",
          "0.314",
          "0.329",
          "0.314",
          "0.329",
          "0.314",
          "0.329"
        ],
        [
          "LIoU",
          "0.322 (+2.55%)",
          "0.345 (+4.86%)",
          "0.322",
          "0.345",
          "0.322",
          "0.345"
        ],
        [
          "LGIoU",
          "0.335 (+6.69%)",
          "0.359 (+9.12%)",
          "0.335",
          "0.359",
          "0.335",
          "0.359"
        ]
      ],'''
new8_rows = '''      "rows": [
        [
          "MSE",
          "0.314",
          "0.302",
          "0.329",
          "0.317"
        ],
        [
          "LIoU",
          "0.322 (+2.55%)",
          "0.313 (+3.64%)",
          "0.345 (+4.86%)",
          "0.335 (+5.68%)"
        ],
        [
          "LGIoU",
          "0.335 (+6.69%)",
          "0.325 (+7.62%)",
          "0.359 (+9.12%)",
          "0.348 (+9.78%)"
        ]
      ],'''
fixes.append((old8_cols, new8_cols))
fixes.append((old8_rows, new8_rows))

# 9. results_tables[2] (Table 4) caption + columns + rows
fixes.append((
    'iterations. LGIoU gains grow with the IoU threshold',
    'iterations. Under GIoU matching the gains grow with the IoU threshold'))

old9_cols = '''      "columns": [
        "Loss",
        "AP",
        "AP75"
      ],'''
new9_cols = '''      "columns": [
        "Loss",
        "AP (IoU)",
        "AP75 (IoU)",
        "AP (GIoU)",
        "AP75 (GIoU)"
      ],'''
old9_rows = '''      "rows": [
        [
          "l1-smooth",
          "0.370",
          "0.358"
        ],
        [
          "LIoU",
          "0.384 (+3.78%)",
          "0.395 (+10.34%)"
        ],
        [
          "LGIoU",
          "0.392 (+5.95%)",
          "0.404 (+12.85%)"
        ]
      ],'''
new9_rows = '''      "rows": [
        [
          "l1-smooth",
          "0.370",
          "0.361",
          "0.358",
          "0.346"
        ],
        [
          "LIoU",
          "0.384 (+3.78%)",
          "0.375 (+3.88%)",
          "0.395 (+10.34%)",
          "0.382 (+10.40%)"
        ],
        [
          "LGIoU",
          "0.392 (+5.95%)",
          "0.382 (+5.82%)",
          "0.404 (+12.85%)",
          "0.395 (+14.16%)"
        ]
      ],'''
fixes.append((old9_cols, new9_cols))
fixes.append((old9_rows, new9_rows))

raw = open(PATH, encoding="utf-8").read()
for i, (old, new) in enumerate(fixes, 1):
    n = raw.count(old)
    if n != 1:
        print(f"ABORT: fix {i} expected 1, found {n} of {old[:70]!r}")
        sys.exit(1)
    raw = raw.replace(old, new)

json.loads(raw)  # validity check
open(PATH, "w", encoding="utf-8").write(raw)
print("OK: all", len(fixes), "fixes applied; JSON valid")
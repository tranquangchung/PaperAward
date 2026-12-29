import json

log = {
    "id": "hnl3375",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        "experiments: 'SST-2 (two-class sentiment, 66.9k train)' -> '6.9k train' (paper Table 1: SST-2 Train 6,920; 66.9k appears nowhere - 67k is GLUE SST-2 cross-contamination)",
    ],
    "notes": "All Tables 2/3/4/5, poisoning rates 20/20/30, template+rationale, GEM 3.94 vs 3.51, SCPN/Iyyer, toy example, Figure 1+2 captions, both key_equations with all symbols verified correct. Unsure (no edit): OLID '13.1k' - paper splits 11,916 train / 13,240 train+valid / 14,099 total, none equals 13.1k, split unlabeled; ASR context '10-20% poisoning on SST-2, OLID, and AG\\'s News' vs AG final rate 30% (experiments) - approximate, not disproven.",
    "verdict": "fixed",
}

p = 'data/reviews_claude/hnl3375.json'
json.dump(log, open(p, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('OK log written')
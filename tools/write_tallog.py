import json

log = {
    "id": "time-aware-lm-tacl2022",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        "results_tables[3] caption: 'widens from +0.8 at Small' -> '-0.2 at Small' (Table 3 body: TempLAMA Small Uniform 20.7 vs Temporal 20.5 = -0.2; +0.8 is the Small CustomNews gap 21.9-21.1; XXL +2.1 = 30.5-28.4 unchanged)",
        "walkthrough step 6 why: 'at 1/30 the compute' -> 'at 1/6 the compute' (paper: finetune on mixture for additional 50K steps vs 300K from scratch = 1/6; the 30x figure is the separate 10K-step finding)",
    ],
    "notes": "All fields verified vs .cache/2106.15110.txt. Unsure (no edit): self_check[1] 'four-year cycles' - no 'four' anywhere in paper; takeaways[0] 'Uniform beats others only on answers valid 5+ years' - paper contrasts Uniform vs year-specific only, Temporal 'strikes a trade-off between these two extremes'.",
    "verdict": "fixed",
}

p = 'data/reviews_claude/time-aware-lm-tacl2022.json'
json.dump(log, open(p, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('OK log written')
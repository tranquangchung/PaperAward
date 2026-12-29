import json

log = {
    "id": "neural-voice-puppetry-eccv2020",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        "results_takeaways[0].evidence: 'confidences range from 1.856 to 9.190' -> '1.856 to 6.505' (6_results.tex:86: 9.190/7.865 are Reference-(Original) self-reenactment column values, not source/target pairs; max over the 24 actual pairs = 6.505, min = 1.856)"
    ],
    "notes": "unsure: fig8 caption '2-3 minutes' vs source 'only 2-3 min' - rendering equivalence only, no edit. Table cell '-1/9.190' left intact (correct verbatim).",
    "verdict": "fixed"
}

with open('data/reviews_claude/neural-voice-puppetry-eccv2020.json', 'w') as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print('OK log written')
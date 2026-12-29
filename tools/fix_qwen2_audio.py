#!/usr/bin/env python3
"""Round-2 fixes for data/papers/speech/qwen2-audio-arxiv2024.json.
1) results_takeaways[0]: fr-en CoVoST2 is a TIE (38.5/38.5), not a win.
2) pseudocode training step numbers must match walkthrough (4=pre-train, 5=SFT, 6=DPO).
"""
import json

PATH = 'data/papers/speech/qwen2-audio-arxiv2024.json'
raw = open(PATH, encoding='utf-8').read()

FIXES = [
    ("better CoVoST2 BLEU in all seven directions",
     "matches or beats CoVoST2 BLEU in all seven directions"),
    ("# Training: Step 5 multi-task pre-training on prompt-answer pairs (520k h total)",
     "# Training: Step 4 multi-task pre-training on prompt-answer pairs (520k h total)"),
    ("# Training: Step 6 SFT on joint audio-analysis + voice-chat data, then DPO (Eq. 2)",
     "# Training: Step 5 SFT on joint audio-analysis + voice-chat data, then Step 6 DPO (Eq. 2)"),
]

for old, new in FIXES:
    n = raw.count(old)
    assert n == 1, f'count {n} for: {old[:60]}'
    raw = raw.replace(old, new)

d = json.loads(raw)
assert len(d['method'].split()) >= 600, len(d['method'].split())
open(PATH, 'w', encoding='utf-8').write(raw)
print('OK, 3 fixes applied; method words =', len(d['method'].split()))
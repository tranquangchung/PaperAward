import json

log = {
    'id': 'warp-acl2021',
    'reviewed': '2026-12-28',
    'model': 'qwen',
    'fixes': [],
    'unsure': [
        'STS-B regression: method field says "trained with a mean-squared-error loss against the clipped gold score", but acl2020.tex:305 says "During inference, we clip the scores within $[1, 5]$" — clipping may be inference-only, not on training gold scores'
    ],
    'verdict': 'ok'
}

with open('data/reviews_claude/warp-acl2021.json', 'w') as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print('written')
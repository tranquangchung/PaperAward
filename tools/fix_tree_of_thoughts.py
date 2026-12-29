import json

P = 'data/papers/nlp/tree-of-thoughts-neurips2023.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    (
        r'A competing branch $4 + 9 = 13$ (left: $10, 13$) is graded impossible because $10 + 13 = 23$ and no product reaches $24$.',
        r'A competing branch $4 + 9 = 13$ (left: $10, 13, 13$) is graded impossible because $10 + 13 + 13 = 36$ and $(13 - 10) \\times 13 = 39$ — no way to reach $24$ with these big numbers.',
    ),
    (
        r'DFS is capped at 100 visited states',
        r'DFS search steps are limited to 100',
    ),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK')
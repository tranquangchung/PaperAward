import json

P = 'data/papers/vision/nougat-arxiv2023.json'
s = open(P, encoding='utf-8').read()

PAIRS = [
    # tldr: 8.2M total = arXiv 7,511,745 (>91.5%) + PMC 536,319 + IDL 446,777 (Table A.1)
    (r'8.2 million automatically generated page-markup pairs from arXiv',
     r'8.2 million page-markup pairs generated mostly from arXiv'),
    # remember bullet (13 words, cap 15)
    (r'8.2M page-markup pairs generated from arXiv LaTeX sources.',
     r'8.2M page-markup pairs generated mostly from arXiv LaTeX sources.'),
    # idea_in_5
    (r'generated free from arXiv LaTeX via LaTeXML',
     r'generated free, mostly from arXiv LaTeX, via LaTeXML'),
    # diagram data-pipeline chain (arXiv >91.5% of the 8.2M total)
    (r'I[arXiv LaTeX source]',
     r'I[mostly arXiv LaTeX sources]'),
]

for old, new in PAIRS:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(P, 'w', encoding='utf-8').write(s)
print('OK: 4 replacements applied, JSON valid')
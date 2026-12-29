import json

P = 'data/papers/nlp/deterministic-nat-emnlp2018.json'
raw = open(P, encoding='utf-8').read()

fixes = [
    # 1. key_equations[1] LVM sum upper bound L -> L+1 (paper Eq.2: sum_{l=0}^{-L+1})
    (r'J_{LVM}(\\theta) = - \\sum_{l=0}^{L} \\left(', r'J_{LVM}(\\theta) = - \\sum_{l=0}^{L+1} \\left('),
    # 2. key_equations[2] final cost sum upper bound L -> L+1 (paper Eq.4)
    (r'J(\\theta) = - \\sum_{l=0}^{L} \\left( \\alpha_l', r'J(\\theta) = - \\sum_{l=0}^{L+1} \\left( \\alpha_l'),
    # 3. method prose Eq.2 form (no spaces around =), same sentence says "all L+1 refinement steps"
    (r'J_{LVM}(\\theta) = -\\sum_{l=0}^{L} \\sum_t', r'J_{LVM}(\\theta) = -\\sum_{l=0}^{L+1} \\sum_t'),
    # 4. discussion_questions: 102 is 10^2 superscript artifact; paper p5: "up to 100 iterations"
    ('up to 102 refinement steps (Fig. 1a)', 'up to 100 refinement steps (Fig. 1a)'),
    # 5. impact
    ("(up to 102 on WMT'14)", "(up to 100 on WMT'14)"),
    # 6. results_takeaways evidence
    ('BLEU keeps improving up to 102 steps;', 'BLEU keeps improving up to 100 steps;'),
    # 7. experiments
    ('improving up to 102 steps; Figure 1b', 'improving up to 100 steps; Figure 1b'),
    # 8. paper_figures[0].what_to_see (caption line keeps "102" verbatim)
    ('creeping up to 102 - deterministic', 'creeping up to 100 - deterministic'),
]

for old, new in fixes:
    n = raw.count(old)
    assert n == 1, f'count={n} for {old[:60]!r}'
    raw = raw.replace(old, new)

json.loads(raw)  # must stay valid JSON
open(P, 'w', encoding='utf-8').write(raw)
print('all 8 fixes applied, JSON valid')
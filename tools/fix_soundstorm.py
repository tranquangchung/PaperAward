import json

p = 'data/papers/speech/soundstorm-arxiv2023.json'
raw = open(p).read()

fixes = [
    # eq4 latex: kept fraction grows over iterations (MaskGIT), not shrinks
    (r'k_i = \\lfloor p_i \\, T \\rfloor, \\quad p_i = \\cos\\!\\left(\\tfrac{i}{I} \\cdot \\tfrac{\\pi}{2}\\right)',
     r'k_i = \\left(1 - \\cos\\!\\left(\\tfrac{i}{I} \\cdot \\tfrac{\\pi}{2}\\right)\\right) \\cdot T'),
    ('the kept fraction $p_i$ follows a cosine schedule from 1 to 0.',
     'the kept fraction grows from near zero to one on a cosine schedule.'),
    ('the top k_i = floor(p_i T) by confidence are kept, and the remainder are resampled, with the kept fraction p_i following a cosine schedule.',
     'the top k_i tokens by confidence are kept and the remainder resampled, the kept fraction growing over iterations on a cosine schedule.'),
    # unverifiable Figure 4 plot numbers -> paper-supported statement
    ('quality climbs from 3.95 to 4.14 MOS (long split) as first-level iterations grow from 1 to 32, 16 iterations already beat level-wise greedy by 0.1-0.2, and extra iterations on finer levels do not help speech.',
     '16 first-level iterations already beat level-wise greedy by 0.1-0.2 in the quality score, further first-level iterations do not improve it, and extra iterations on finer levels give no significant gain for speech.'),
    ('First-level tokens dominate perceived quality (3.95 to 4.14 MOS across iteration counts), while extra iterations on finer levels do not help speech.',
     'First-level tokens dominate perceived quality (16 iterations beat level-wise greedy by 0.1-0.2; more do not help), while extra iterations on finer levels do not help speech.'),
    # toy example: schedule direction + unverifiable 0.66
    ('iteration 1 keeps only the tokens the model is most sure of (say the loudest phoneme onsets), iteration 2 keeps twice as many, and so on, until all 1500 tokens at level 1 are set',
     'iteration 1 keeps only a small fraction of the tokens the model is most sure of, later rounds keep steadily more, and so on, until all 1500 tokens at level 1 are set'),
    ("(consistency ~0.91 vs AudioLM's ~0.66)",
     "(consistency 0.91 vs AudioLM's 0.86, long split)"),
]

for old, new in fixes:
    assert raw.count(old) == 1, ('BAD', raw.count(old), old[:70])
    raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w').write(raw)
print('part1 ok:', len(fixes), 'fixes')
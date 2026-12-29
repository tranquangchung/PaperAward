import json
p = 'data/papers/nlp/hate-speech-naaclsrw2016.json'
s = open(p).read()
reps = [
    (r'\\arg\\max_a F1_a^{(i)} \\neq \\arg\\max_a F1_a',
     r'\\arg\\max_{s \\in \\{A,B\\}} F1_s^{(i)} \\neq \\arg\\max_{s \\in \\{A,B\\}} F1_s'),
    ('Each resample i re-trains every feature set a and produces F1 scores; the indicator counts resamples whose winner differs from the winner on the full data.',
     "For each pair of feature sets under comparison, the test resamples the data and recomputes both systems' F1 scores from their predictions; the indicator counts resamples whose winner differs from the winner on the full data."),
    ('Retrain 10,000 times on resampled data. If the same feature set keeps winning',
     'Resample the data 10,000 times and recompute who wins each time. If the same feature set keeps winning'),
    ('"symbol": "a",\n          "meaning": "one feature-set configuration in the grid search"',
     '"symbol": "A, B",\n          "meaning": "the two feature sets being compared (pairwise test)"'),
    ('"symbol": "F1_a^{(i)}",\n          "meaning": "F1 of feature set a on resample i"',
     '"symbol": "F1_s^{(i)}",\n          "meaning": "F1 of system s (A or B) on resample i"'),
    ('"symbol": "argmax_a",\n          "meaning": "the winning feature set (highest F1)"',
     '"symbol": "argmax",\n          "meaning": "the winning system of the pair (higher F1)"'),
]
for old, new in reps:
    assert s.count(old) == 1, ('anchor not unique', old[:60], s.count(old))
    s = s.replace(old, new)
json.loads(s)
open(p, 'w').write(s)
print('OK')
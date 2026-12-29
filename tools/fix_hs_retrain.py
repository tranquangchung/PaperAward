import json
p = 'data/papers/nlp/hate-speech-naaclsrw2016.json'
s = open(p).read()
reps = [
    ('Resample the corpus 10,000 times, retrain every configuration, and count how often the winning feature set changes; significance at p < 0.05.',
     'Resample the corpus 10,000 times, recompute each pair of systems\' F1 from their stored predictions, and count how often the winner flips; significance at p < 0.05.'),
    ('p = mean(argmax(F1(resample_i)) != best for i in range(10000))',
     'p = mean(argmax(F1_s(resample_i) for s in (A, B)) != argmax(F1_s for s in (A, B)) for i in range(10000))'),
]
for old, new in reps:
    assert s.count(old) == 1, ('anchor not unique', old[:60], s.count(old))
    s = s.replace(old, new)
json.loads(s)
open(p, 'w').write(s)
print('OK')
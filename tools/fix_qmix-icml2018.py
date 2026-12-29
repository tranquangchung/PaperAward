import json

path = 'data/papers/ml/qmix-icml2018.json'
s = open(path).read()

pairs = [
    # read_first: 'rnn-lstm' has no matching page in data/papers/ (broken link)
    ('"rnn-lstm"', '"rnn-arch-icml2015"'),
    # prerequisites_v2 DQN learn: same broken slug AND mismatched concept -> canonical DQN page
    ('"learn": "https://paperaward.github.io/paper/rnn-lstm/"',
     '"learn": "https://paperaward.github.io/paper/dqn-nature2015/"'),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
open(path, 'w').write(s)
print('OK')
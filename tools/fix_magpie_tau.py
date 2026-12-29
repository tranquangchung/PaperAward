import json

p = '/data/tranquangchung/workspace/My_App/PaperAward/data/papers/nlp/magpie-iclr2025.json'
s = open(p).read()
i = s.find('The Reward-based filters')
j = s.find('the Output Length filter', i)
assert i > 0 and j > i, (i, j)
bs = chr(92) * 2
good = ('The Reward-based filters threshold r* at $' + bs + 'tau_1 = -12$ and the reward difference '
        'r* minus r_base at $' + bs + 'tau_2 = 0$, while quality and difficulty filters use '
        'word-level thresholds (Table 5); ')
s = s[:i] + good + s[j:]
json.loads(s)
open(p, 'w').write(s)
print('fixed, json parses OK')
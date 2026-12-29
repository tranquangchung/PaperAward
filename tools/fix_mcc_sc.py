import json
p = 'data/papers/vision/mcc-eccv2020.json'
d = json.load(open(p))
a = d['self_check'][1]['a']
a = a.replace(r'$(W \\propto 1 + \\exp(-H))$', r'$(W \propto 1 + \exp(-H))$')
d['self_check'][1]['a'] = a
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
i = a.find('propto')
print(repr(a[i-20:i+30]))
import json

P = 'data/papers/ml/vit-adapter-iclr2023.json'
d = json.load(open(P))
n = 0

def rep(container, key, old, new):
    global n
    s = container[key]
    assert isinstance(s, str), key
    c = s.count(old)
    assert c == 1, f'{key}: {c} matches for {old!r}'
    container[key] = s.replace(old, new)
    n += 1

# 1 tldr
rep(d, 'tldr', 'without touching the backbone', 'with no backbone modification')
# 2 one_liner
rep(d, 'one_liner', 'without retraining', 'with no vision-specific backbone redesign')
# 3 idea_in_5
rep(d, 'idea_in_5', 'beside the frozen ViT', 'beside the plain ViT')
# 4 toy_example (grammar + backbone claim)
rep(d, 'toy_example', 'At init the gate gamma of 0,', 'At init the gate gamma is 0,')
rep(d, 'toy_example', 'while the backbone weights never change.',
    'without disturbing the pretrained features.')
# 5 impact
rep(d, 'impact', 'a frozen image-pretrained ViT', 'an image-pretrained plain ViT')
rep(d, 'impact', 'Florence-based', 'Uni-Perceiver-based')
# 6 keyword Florence
for k in d['keywords']:
    if '(Florence)' in k['meaning']:
        rep(k, 'meaning', '(Florence)', '(Uni-Perceiver)')
# 7 glossary Florence term + overclaim
for g in d['glossary']:
    if g['term'] == 'Florence multi-modal weights':
        rep(g, 'term', 'Florence multi-modal weights', 'Uni-Perceiver multi-modal weights')
        rep(g, 'explanation',
            'plain ViT-Adapter can consume it, vision-specific backbones cannot.',
            'plain ViT-Adapter consumes it directly; pairing it with vision-specific backbones is difficult.')
# 8 self_check[0]
for s in d['self_check']:
    if "frozen pretrained ViT's output" in s['a']:
        rep(s, 'a', "frozen pretrained ViT's output", "plain pretrained ViT's output")
# 9-10 figure_anim captions
steps = d['figure_anim']['steps']
rep(steps[0], 'caption',
    'A frozen ViT runs along the top; a parallel adapter branch below gives it CNN-style spatial priors, without retraining the backbone.',
    'A plain pretrained ViT runs along the top; a parallel adapter branch below gives it CNN-style spatial priors without changing the backbone architecture.')
rep(steps[1], 'caption', 'The frozen ViT stays as is:', 'The plain ViT stays as is:')
# 11 pseudocode comment
rep(d['pseudocode'], 'code', '# frozen pretrained ViT block', '# plain pretrained ViT block')
# 12 metrics[2] meaning
rep(d['metrics'][2], 'meaning', 'frozen-size ViT', 'unchanged ViT backbone')

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')
json.load(open(P))
print('replacements:', n)
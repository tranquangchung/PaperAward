import json

P = 'data/papers/vision/bit-eccv2018.json'
d = json.load(open(P))

def rep(container, key, old, new, expect=1):
    v = container[key]
    assert isinstance(v, str), f'{key} not str'
    n = v.count(old)
    assert n == expect, f'{key}: found {n}x, expected {expect}x for: {old[:60]!r}'
    container[key] = v.replace(old, new)

# A: tldr
rep(d, 'tldr',
    'reaches 85.4% ImageNet top-1, showing weak web supervision',
    'reaches 84.2% ImageNet top-1 (85.4% with a wider 32\u00d748d net), showing weak web supervision')

# B: idea_in_5
rep(d, 'idea_in_5',
    'Finetuned on ImageNet-1k, the pretrained network hits 85.4% top-1, beating every supervised baseline.',
    'Finetuned on ImageNet-1k, the pretrained network reaches 84.2% top-1, a new state of the art.')

# C: pseudocode step
rep(d['pseudocode'], 'code', 'Step 6: IN-1k 85.4%', 'Step 6: IN-1k 84.2%')

# D: why_it_matters
rep(d, 'why_it_matters', 'from 6M to 3.5B images', 'from 3.5M to 3.5B images')

# E + F: problem
rep(d, 'problem', 'ImageNet has 1.2M curated images', 'ImageNet has 1.3M curated images')
rep(d, 'problem',
    'Flickr-based supervision (tags, n-grams) existed at billion scale but transferred weakly.',
    'Flickr-based supervision (tags, n-grams) existed in 100M-photo collections but transferred weakly.')

# G + J: results_takeaways[0].evidence
rep(d['results_takeaways'][0], 'evidence',
    '84.2% with IG-940M-1.5k 32\u00d716d vs 79.6%',
    '84.2% with IG-3.5B-17k 32\u00d716d vs 79.6%')
rep(d['results_takeaways'][0], 'evidence',
    'previous state of the art (SENet, 82.7%)',
    'previous state of the art (NASNet-A, 82.7%)')

# H: results_takeaways[0].source
rep(d['results_takeaways'][0], 'source', 'Table 6', 'Table 6, Fig. 1')

# I: self_check answer about resampling
hit = 0
for item in d['self_check']:
    if 'Squaring the root duplicates rare-tag images' in item['a']:
        rep(item, 'a',
            'Squaring the root duplicates rare-tag images while still letting head tags appear.',
            'Taking the square root of the hashtag frequencies and renormalizing gives rare-tag images much more sampling weight, while head tags still appear.')
        hit += 1
assert hit == 1, f'self_check hits: {hit}'

# K: results_takeaways[1].evidence
rep(d['results_takeaways'][1], 'evidence',
    'IG-940M-1.5k and IG-3.5B-17k features',
    'IG-940M-1k and IG-3.5B-17k features')

# L: reading_guide
rep(d, 'reading_guide',
    'Section 2.2 defines the datasets and naming template',
    'Sections 2.1-2.2 define the datasets and naming template')

# M: diagram.mermaid
rep(d['diagram'], 'mermaid',
    'R[ImageNet-1k: 85.4% top-1, SOTA]',
    'R[ImageNet-1k: 84.2% top-1, SOTA]')

# N: toy_example cross-entropy math
rep(d, 'toy_example',
    r'puts 0.4 total mass on those two hashtags, the cross-entropy loss is $-\frac{1}{2}\log 0.4$ per hashtag slot',
    r'puts 0.4 total mass on those two hashtags, split evenly (0.2 each), the cross-entropy loss is $-\log 0.2 \approx 1.6$')

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

# re-verify
d2 = json.load(open(P))
assert '85.4% ImageNet top-1 (85.4%' not in d2['tldr'] or '84.2%' in d2['tldr']
assert 'reaches 84.2% ImageNet top-1' in d2['tldr']
assert 'hits 85.4% top-1' not in d2['idea_in_5']
assert 'Step 6: IN-1k 84.2%' in d2['pseudocode']['code']
assert '1.3M curated' in d2['problem']
assert '100M-photo collections' in d2['problem']
assert 'IG-3.5B-17k 32' in d2['results_takeaways'][0]['evidence']
assert 'NASNet-A, 82.7%' in d2['results_takeaways'][0]['evidence']
assert d2['results_takeaways'][0]['source'] == 'Table 6, Fig. 1' or 'Table 6, Fig. 1' in d2['results_takeaways'][0]['source']
assert 'IG-940M-1k and IG-3.5B-17k' in d2['results_takeaways'][1]['evidence']
assert 'Sections 2.1-2.2' in d2['reading_guide']
assert 'R[ImageNet-1k: 84.2% top-1, SOTA]' in d2['diagram']['mermaid']
assert r'$-\log 0.2 \approx 1.6$' in d2['toy_example']
print('ALL 14 REPLACEMENTS APPLIED + VERIFIED')
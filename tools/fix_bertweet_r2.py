import json

P = 'data/papers/nlp/bertweet-emnlp2020.json'
d = json.load(open(P))


def rep(container, key, old, new, expect=1):
    s = container[key]
    assert isinstance(s, str), f'{key} not str'
    n = s.count(old)
    assert n == expect, f'{key}: found {n}x, expected {expect}: {old[:60]!r}'
    container[key] = s.replace(old, new)


# Fix 1+5: broken printed keyword count ("11 keywords") in method AND walkthrough[1]
rep(d, 'method',
    'at least one of 11 keywords such as',
    'at least one of a set of related keywords such as', expect=1)
rep(d['walkthrough'][1], 'detail',
    'at least one of 11 keywords such as',
    'at least one of a set of related keywords such as', expect=1)

# Fix 2: takeaway[0] - Ritter11 hard is also a loss vs XLM-R-base
rep(d['results_takeaways'][0], 'evidence',
    'except Ritter11 soft tagging (90.1 versus 90.4)',
    'except Ritter11 POS tagging, where XLM-R-base leads slightly '
    '(soft 90.4 versus 90.1, hard 90.3 versus 89.5)')

# Fix 3: takeaway[1] - universal soft>hard quantifier too strong
rep(d['results_takeaways'][1], 'evidence',
    'Soft scores are generally higher than hard scores for every model on every dataset.',
    'Soft scores are generally higher than hard scores across models and '
    'datasets, with occasional cell-level exceptions.')

# Fix 4: takeaway[2] - evidence contradicted our own Table 0 (RoBERTa-large
# loses ARK and TB-V2 POS to BERTweet)
rep(d['results_takeaways'][2], 'evidence',
    'RoBERTa-large and XLM-R-large score higher on POS and NER, while BERTweet '
    'beats them on both classification sets (AvgRec 73.2 versus 72.5 and 71.7; '
    'F1pos 74.6 versus 73.2 and 70.8).',
    'Both large models beat BERTweet on every NER column and lead POS overall '
    '(RoBERTa-large falls behind on ARK and TB-V2), while BERTweet beats them on '
    'both classification sets (AvgRec 73.2 versus 72.5 and 71.7; F1pos 74.6 '
    'versus 73.2 and 70.8).')

# Fix 6: walkthrough[5] - two loss cells, not one
rep(d['walkthrough'][5], 'what',
    'BERTweet wins all but one cell against same-size baselines.',
    'BERTweet wins all but Ritter11 POS tagging against same-size baselines.')

# Fix 7: pseudocode carries the broken keyword count a third time
rep(d, 'pseudocode',
    'pandemic(stream, 11 keywords)',
    'pandemic(stream, keyword_set)')

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

# Re-verify
d2 = json.load(open(P))
assert '11 keywords' not in json.dumps(d2), 'leftover 11 keywords'
assert 'all but one cell' not in json.dumps(d2)
assert 'for every model on every dataset' not in json.dumps(d2)
assert d2['method'].count('a set of related keywords such as covide19'.replace('covide19', 'covid19')) == 1
assert 'pandemic(stream, keyword_set)' in d2['pseudocode']
print('OK: 7 fixes applied and verified')
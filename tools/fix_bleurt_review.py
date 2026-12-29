#!/usr/bin/env python3
"""Fix bleurt-acl2020.json review errors A-L. Race-guarded atomic write."""
import json, os, sys, tempfile

PATH = 'data/papers/nlp/bleurt-acl2020.json'
d = json.load(open(PATH))

# ---- race guards: characteristic substrings must be present BEFORE edits ----
GUARDS = [
    ('experiments', 'metrics are scored by Kendall tau and pairwise accuracy'),
    ('experiments', 'en-de direction, 7 language pairs averaged'),
    ('experiments', 'the metric trains on easy data and is tested on progressively worse data'),
    ('experiments', 'BLEURT with zero WebNLG fine-tuning (synthetic pre-training, then WMT16-18, then straight to WebNLG)'),
    ('method', 'WMT17 (5,360 to 147,691 records depending on language pair), WMT18 (9,492 English records), or WMT16+17+18 combined'),
    ('walkthrough4', '5,360 to 147,691 records depending on the language pair'),
    ('selfcheck2', 'trains mostly on good translations while the test set stays balanced'),
    ('metrics1', 'DA (pairwise accuracy) x100'),
    ('metrics2', 'training pairs sampled with probability proportional to 1/B^α over 10 quality bins'),
    ('remember2', 'WMT17: tau 62.5, DA 81.8 - best baseline 58.0'),
    ('diagram', 'R[State-of-the-art tau/DA on WMT 2017-2019 + drift robustness]'),
    ('results_table', '(tau and DA x100; higher is better)'),
    ('rt0cap', 'already beating all baselines'),
    ('rt1cap', 'de-en, fi-en, gu-en, kk-en, lt-en, ru-en; tau / DA x100'),
    ('rt2cap', 'test data kept unskewed'),
    ('rt2row', 'All metrics degrade mildly as test quality drops'),
    ('rt3row', 'zero WebNLG fine-tuning'),
    ('fig3', 'BLEURT bars stay high even at 0 records, while BLEU and Meteor collapse'),
    ('fig4', 'everything stays near zero'),
    ('glossary1', 'DA (pairwise accuracy)'),
    ('dq2', 'metrics trained on good data score badly on worse data'),
    ('kw3', 'test-time shift to worse output quality'),
    ('pseudocode', '# 5,360 - 147,691 records'),
]
for where, g in GUARDS:
    if where == 'experiments':
        assert d['experiments'].count(g) == 1, f'guard experiments: {g!r}'
    elif where == 'method':
        assert d['method'].count(g) == 1, f'guard method: {g!r}'
    elif where == 'walkthrough4':
        assert d['walkthrough'][4]['what'].count(g) == 1
    elif where == 'selfcheck2':
        assert d['self_check'][2]['a'].count(g) == 1
    elif where == 'metrics1':
        assert d['metrics'][1]['name'] == g
    elif where == 'metrics2':
        assert d['metrics'][2]['meaning'].count(g) == 1
    elif where == 'remember2':
        assert d['remember'][2].startswith(g), d['remember'][2]
    elif where == 'diagram':
        assert d['diagram']['mermaid'].count(g) == 1
    elif where == 'results_table':
        assert d['results_table']['caption'].count(g) == 1
    elif where == 'rt0cap':
        assert d['results_tables'][0]['caption'].count(g) == 1
    elif where == 'rt1cap':
        assert d['results_tables'][1]['caption'].count(g) == 1
    elif where == 'rt2cap':
        assert d['results_tables'][2]['caption'].count(g) == 1
    elif where == 'rt2row':
        assert d['results_tables'][2]['rows'][0][2] == g
    elif where == 'rt3row':
        assert d['results_tables'][3]['rows'][2][1] == g
    elif where == 'fig3':
        assert any('fig3' in f['file'] and f['what_to_see'].count(g) == 1 for f in d['paper_figures'])
    elif where == 'fig4':
        assert any('fig4' in f['file'] and f['what_to_see'].count(g) == 1 for f in d['paper_figures'])
    elif where == 'glossary1':
        assert d['glossary'][1]['term'] == g
    elif where == 'dq2':
        assert d['discussion_questions'][2].count(g) == 1
    elif where == 'kw3':
        assert d['keywords'][3]['meaning'].count(g) == 1
    elif where == 'pseudocode':
        assert d['pseudocode']['code'].count(g) == 1
print('guards OK')

def sub(container, old, new, label):
    n = container.count(old)
    assert n == 1, f'{label}: count={n} for {old[:60]!r}'
    return container.replace(old, new)

# ---- A/B: WMT17 second metric is Pearson r, pairs are to-English ----
d['experiments'] = sub(d['experiments'],
    'metrics are scored by Kendall tau and pairwise accuracy',
    'metrics are scored by Kendall tau and a second agreement metric (Pearson r on WMT17, Direct Assessment on WMT18-19)', 'A1')
d['experiments'] = sub(d['experiments'],
    'On WMT 2017 (en-de direction, 7 language pairs averaged), BLEURT reaches 62.5 tau / 81.8 DA versus',
    'On WMT 2017 (7 to-English language pairs averaged), BLEURT reaches 62.5 tau / 81.8 Pearson r versus', 'AB2')
# ---- D: zh-en missing from WMT19 pair list ----
d['experiments'] = sub(d['experiments'],
    '(7 pairs: de, fi, gu, kk, lt, ru to English)',
    '(7 pairs: de, fi, gu, kk, lt, ru, zh to English)', 'D1')
# ---- E: drift direction reversed ----
d['experiments'] = sub(d['experiments'],
    'so the metric trains on easy data and is tested on progressively worse data; keeping 50.7% / 30.3% / 20.4% / 11.9% of the 5,344 records at alpha = 0.5 / 1.0 / 1.5 / 3.0, every metric degrades as test data gets worse, BLEURT without pre-training falls below BERTscore',
    'so training data is re-weighted toward low-rated translations while test data is re-weighted toward high-rated ones; keeping 50.7% / 30.3% / 20.4% / 11.9% of the 5,344 training records at alpha = 0.5 / 1.0 / 1.5 / 3.0, agreements fall for every metric as the test skew grows - ranking only good systems is harder than separating good from bad - and BLEURT without pre-training falls below BERTscore', 'E1')
# ---- F: WebNLG zero-fine-tuning wording ----
d['experiments'] = sub(d['experiments'],
    'and BLEURT with zero WebNLG fine-tuning (synthetic pre-training, then WMT16-18, then straight to WebNLG) is comparable to BERTscore',
    'and the BLEURT checkpoint (synthetic pre-training, then WMT16-18 fine-tuning) is comparable to BERTscore on WebNLG with zero WebNLG training records', 'F1')
# ---- C/H: per-year counts; drop unsupported "WMT16+17+18 combined" from method ----
d['method'] = sub(d['method'],
    'then fine-tuning on real human ratings - WMT17 (5,360 to 147,691 records depending on language pair), WMT18 (9,492 English records), or WMT16+17+18 combined - for 40k steps',
    'then fine-tuning on real human ratings - 5,360 records for WMT17, 9,492 for WMT18, and 147,691 for WMT19 - for 40k steps', 'CH1')
# ---- C: walkthrough / pseudocode / self_check counts ----
d['walkthrough'][4]['what'] = sub(d['walkthrough'][4]['what'],
    '5,360 to 147,691 records depending on the language pair',
    '5,360 to 147,691 records per year', 'C2')
d['pseudocode']['code'] = sub(d['pseudocode']['code'],
    '# 5,360 - 147,691 records',
    '# 5,360 / 9,492 / 147,691 records per year', 'C3')
d['self_check'][0]['a'] = sub(d['self_check'][0]['a'],
    '(5,360-147,691 records)',
    '(5,360-147,691 records per year)', 'C4')
# ---- E: self_check[2] drift mechanism ----
d['self_check'][2]['a'] = sub(d['self_check'][2]['a'],
    r'It resamples training pairs with probability proportional to $1/B^{\alpha}$ over 10 quality bins, so the metric trains mostly on good translations while the test set stays balanced - simulating deployment on worse outputs.',
    r'It resamples training pairs with probability proportional to $1/B^{\alpha}$ and test pairs with $1/(11-B)^{\alpha}$ over 10 quality bins, so training concentrates on low-rated translations while test concentrates on high-rated ones, which makes ranking the surviving good systems much harder.', 'E2')
# ---- A: metrics[1] ----
d['metrics'][1]['name'] = 'DA (Direct Assessment) x100'
d['metrics'][1]['meaning'] = 'agreement between metric scores and human Direct Assessment ratings'
d['metrics'][1]['context'] = 'BLEURT 38.1 on WMT18 vs 37.1 for roBERTa BERTscore.'
# ---- E: metrics[2] meaning ----
d['metrics'][2]['meaning'] = sub(d['metrics'][2]['meaning'],
    'training pairs sampled with probability proportional to 1/B^α over 10 quality bins',
    r'training pairs sampled with probability proportional to $1/B^{\alpha}$, test pairs with $1/(11-B)^{\alpha}$, over 10 quality bins', 'E3')
# ---- A: remember[2] (<=15 words) ----
d['remember'][2] = 'WMT17: tau 62.5, Pearson r 81.8 - best baseline 58.0; drift-robust.'
# ---- A: diagram ----
d['diagram']['mermaid'] = sub(d['diagram']['mermaid'],
    'R[State-of-the-art tau/DA on WMT 2017-2019 + drift robustness]',
    'R[State-of-the-art agreement on WMT 2017-2019 + drift robustness]', 'A2')
# ---- A: results_table caption + column ----
d['results_table']['caption'] = sub(d['results_table']['caption'],
    '(tau and DA x100; higher is better)',
    '(tau and Pearson r x100; higher is better)', 'A3')
assert d['results_table']['columns'][2] == 'DA x100'
d['results_table']['columns'][2] = 'Pearson r x100'
# ---- J: WMT18 caption ----
d['results_tables'][0]['caption'] = sub(d['results_tables'][0]['caption'],
    'BLEURT again leads; BLEURT_base-pre shows the pre-trained-but-unfine-tuned metric already beating all baselines.',
    'BLEURT again leads; BLEURT_base-pre already beats all baselines on tau (33.6), though roBERTa BERTscore stays ahead on DA (37.1 vs 36.4).', 'J1')
# ---- D: WMT19 caption pair list ----
d['results_tables'][1]['caption'] = sub(d['results_tables'][1]['caption'],
    '(de-en, fi-en, gu-en, kk-en, lt-en, ru-en; tau / DA x100)',
    '(de-en, fi-en, gu-en, kk-en, lt-en, ru-en, zh-en; tau / DA x100)', 'D2')
# ---- K: drift caption ----
d['results_tables'][2]['caption'] = sub(d['results_tables'][2]['caption'],
    'Quality-drift stress test on WMT17: training data re-weighted by skew alpha over 10 quality bins; test data kept unskewed. Fractions are of the 5,344 usable records.',
    'Quality-drift stress test on WMT17: over 10 quality bins, skew alpha re-weights training data toward low-rated translations and test data toward high-rated ones. Fractions are of the 5,344 usable training records.', 'K1')
# ---- L: drift row 0.5 ----
d['results_tables'][2]['rows'][0][2] = 'Agreements fall for all metrics as test skew increases'
# ---- F: WebNLG table rows ----
d['results_tables'][3]['rows'][1][2] = 'Needed this much to dominate baselines on most tasks'
d['results_tables'][3]['rows'][2][0] = 'BLEURT checkpoint (synthetic pre-training -> WMT16-18 fine-tune)'
d['results_tables'][3]['rows'][2][1] = 'zero WebNLG records'
# ---- I: fig3 what_to_see ----
for f in d['paper_figures']:
    if 'fig3' in f['file']:
        f['what_to_see'] = sub(f['what_to_see'],
            'BLEURT bars stay high even at 0 records, while BLEU and Meteor collapse.',
            'the fully pre-trained BLEURT is competitive even at 0 records, other BLEURT variants climb steeply as records are added, and record-free BLEU and Meteor stay flat.', 'I1')
# ---- G: fig4 what_to_see ----
for f in d['paper_figures']:
    if 'fig4' in f['file']:
        f['what_to_see'] = sub(f['what_to_see'],
            'with all other tasks already present (right), everything stays near zero.',
            'removing one task from the full model (right) costs little, except entailment, which drops about 3.5%.', 'G1')
# ---- A: glossary[1] ----
d['glossary'][1]['term'] = 'DA (Direct Assessment)'
d['glossary'][1]['explanation'] = "agreement between a metric's scores and human Direct Assessment ratings"
# ---- E: discussion_questions[2] ----
d['discussion_questions'][2] = sub(d['discussion_questions'][2],
    'Quality drift makes metrics trained on good data score badly on worse data. Would collecting training ratings skewed toward bad outputs be a better fix than synthetic pre-training?',
    'In the drift stress test, training data is skewed toward low-rated translations and test data toward high-rated ones, and agreement falls for all metrics. Would a different data mix be a better fix than synthetic pre-training?', 'E4')
# ---- E: keywords[3] ----
d['keywords'][3]['meaning'] = sub(d['keywords'][3]['meaning'],
    'test-time shift to worse output quality; the robustness test BLEURT was built for',
    'train/test quality mismatch: training skewed to low-rated, test to high-rated outputs', 'E5')

# ---- leftover scan ----
blob = json.dumps(d, ensure_ascii=False)
for bad in ['pairwise accuracy', 'en-de direction', 'easy data', 'unskewed', 'Meteor collapse',
            'everything stays near zero', 'WMT16+17+18 combined', 'DA 81.8', '81.8 DA',
            'depending on language pair', 'depending on the language pair', 'stays balanced',
            'score badly on worse data', 'test-time shift to worse']:
    assert bad not in blob, f'LEFTOVER: {bad!r}'
print('leftover scan OK')

# ---- word caps ----
wk = len(d['walkthrough'][4]['what'].split())
rm = len(d['remember'][2].split())
kw = len(d['keywords'][3]['meaning'].split())
print(f'walkthrough4.what={wk}w (<=30), remember2={rm}w (<=15), keywords3.meaning={kw}w (<=15)')
assert wk <= 30 and rm <= 15 and kw <= 15

# ---- atomic write ----
fd, tmp = tempfile.mkstemp(dir='data/papers/nlp', suffix='.tmp')
with os.fdopen(fd, 'w') as fh:
    fh.write(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
os.replace(tmp, PATH)
print('WROTE', PATH)
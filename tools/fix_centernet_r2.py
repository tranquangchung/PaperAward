import json

PATH = 'data/papers/vision/centernet-iccv2019.json'
d = json.load(open(PATH))


def rep(container, key, old, new):
    v = container[key]
    assert isinstance(v, str), type(v)
    n = v.count(old)
    assert n == 1, f'expected 1 match, got {n} for {old!r}'
    container[key] = v.replace(old, new)


# (a) idea_in_5: FD 32.7% is under a third; "minimal costs" (300->340ms); "closely matches"
rep(d, 'idea_in_5',
    'over a third of detections are wrong',
    'about a third of detections are wrong')
rep(d, 'idea_in_5',
    'so the fix costs nothing',
    'so the fix costs only a little extra compute')
rep(d, 'idea_in_5',
    'matching the best two-stage detectors in one pass',
    'closely matching the best two-stage detectors in one pass')

# (b) one_liner: FD drops ~4.5 points, not "collapse"
rep(d, 'one_liner',
    'false positives collapse',
    'false positives fall')

# (c) why_it_matters: FD-rate diagnostic came with CornerNet; paper says "closely matches"
rep(d, 'why_it_matters',
    'rates, a diagnostic later reused across the literature, and its AP 47.0% matched '
    'the best two-stage detector PANet',
    'rates, and its AP 47.0% closely matched the best two-stage detector PANet')

# (d) key_equations[3].intuition: broken math markup L_$det^{c}$e -> proper LaTeX
rep(d['key_equations'][3], 'intuition',
    'L_$det^{c}$e',
    r'$\mathcal{L}^{ce}_{det}$')

# (e) results_takeaways[1].claim
rep(d['results_takeaways'][1], 'claim',
    'False positives collapse at every scale',
    'False positives fall at every scale')

# (f) limitations: 270ms is CenterNet511-52; CornerNet511-104 = 300ms, CenterNet511-104 = 340ms
rep(d, 'limitations',
    'inference is slower per image than CornerNet-52 (340ms vs 270ms for the 104-layer model)',
    'inference is slower per image than the CornerNet-104 baseline (340ms vs 300ms on a '
    'P100; the 52-layer CenterNet runs at 270ms)')

# (g) impact: FD-rate analysis came with CornerNet; this paper applies it to quantify gains
rep(d, 'impact',
    'and popularized FD-rate analysis of false positives',
    'and used false discovery (FD) rate analysis to quantify those gains')

with open(PATH, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

d2 = json.load(open(PATH))
assert 'costs nothing' not in d2['idea_in_5']
assert 'over a third' not in d2['idea_in_5']
assert 'collapse' not in d2['one_liner'] and 'collapse' not in d2['results_takeaways'][1]['claim']
assert 'later reused' not in d2['why_it_matters']
assert 'L_$det' not in d2['key_equations'][3]['intuition']
assert 'CornerNet-52 (340ms' not in d2['limitations']
assert 'popularized FD-rate' not in d2['impact']
print('all 8 replacements applied and verified')
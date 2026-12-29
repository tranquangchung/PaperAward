import json

P = 'data/papers/speech/zipformer-iclr2024.json'
raw = open(P).read()
d = json.loads(raw)
applied = []


def rep(container, key, old, new):
    s = container[key]
    assert s.count(old) == 1, f'count={s.count(old)} for {old[:50]!r} in {key}'
    container[key] = s.replace(old, new)
    applied.append(f'{key}: {old[:45]!r} -> {new[:45]!r}')


# F1 tldr: paper says "approach", not "beat"
rep(d, 'tldr', 'It beats Conformer on LibriSpeech', 'It matches Conformer on LibriSpeech')
# F2 idea_in_5 same overstatement
rep(d, 'idea_in_5', 'The result beats Conformer on LibriSpeech',
    "The result matches Conformer's LibriSpeech numbers")
# F3 walkthrough[0]: middle stacks are widest (Table 1 dims 192/256/384/512/384/256)
rep(d['walkthrough'][0], 'what', 'the middle stacks are deepest',
    'the middle stacks are widest')
# F4 pseudocode: "deepest at 6.25 Hz" -> middle
rep(d['pseudocode'], 'code', 'deepest at 6.25 Hz', 'middle at 6.25 Hz')
# F5 eq5 (Bypass) intuition reversed vs paper l.259-262
eq5 = d['key_equations'][5]
assert eq5['latex'].startswith(r'\mathrm{Bypass}'), eq5['latex'][:40]
eq5['intuition'] = ('A soft, learnable residual: initially the bypass is nearly closed, '
                    'so output is almost purely the module output; later, c can drop '
                    'and route information around modules.')
applied.append('eq5 intuition reversed -> corrected')
# F6 eq5 symbol c: paper says "initially limit the values of c in range of [0.9, 1.0]"
sym = eq5['symbols'][2]
assert sym['symbol'] == r'\mathbf{c}', sym['symbol']
rep(sym, 'meaning', 'initialized in [0.9, 1.0]',
    'constrained to [0.9, 1.0] early in training')
# F7 insert 4 missing Table 2 rows in paper order
rows = d['results_tables'][0]['rows']


def find_row(name):
    for i, r in enumerate(rows):
        if r[0] == name:
            return i
    raise AssertionError(f'row {name} not found')


i = find_row('Squeezeformer-S')
rows.insert(i, ['Squeezeformer-XS', 'CTC', '9.0', '18.2', '3.74', '9.09'])
i = find_row('Squeezeformer-S')
rows.insert(i + 1, ['Squeezeformer-SM', 'CTC', '28.2', '47.6', '2.79', '6.89'])
i = find_row('Squeezeformer-M')
rows.insert(i + 1, ['Squeezeformer-ML', 'CTC', '125.1', '183.3', '2.61', '6.05'])
i = find_row('E-Branchformer-L')
rows.insert(i, ['Branchformer', 'CTC/AED', '116.2', '238.3', '2.4', '5.5'])
applied.append('results_tables[0]: +4 rows (XS, SM, ML, Branchformer)')
# F8 toy: c in [0.9,1.0] means module fully active, not bypassed
rep(d, 'toy_example', '(module nearly bypassed)',
    '(bypass nearly closed, module fully active)')
# F9 toy: paper's >50% FLOPs claim is Zipformer-L vs reproduced Conformer-L
rep(d, 'toy_example',
    'the paper reports roughly half the encoder FLOPs of Conformer for Zipformer-M',
    'the paper reports Zipformer-L saves over 50% encoder FLOPs versus a reproduced '
    'Conformer-L')
# F10 why_it_matters: "approach" per l.529-530
rep(d, 'why_it_matters', 'the first model to match the published Conformer results',
    'the first model to approach the published Conformer results')
# F11 method: middle stack widest (Table 1)
rep(d, 'method', 'the deepest and narrowest stack (6.25 Hz)',
    'the deepest and widest stack (6.25 Hz)')
# F12 method: NLA parenthesization per l.255
rep(d, 'method', 'attention(tanh(B \u2299 C))', 'attention(tanh(B) \u2299 C)')
# F13 method: "initially limit" per l.260
rep(d, 'method', 'c initialized in [0.9, 1.0] and floored at 0.2',
    'c limited to [0.9, 1.0] early in training and floored at 0.2')
# F14 method: SwooshL normally-off = feed-forward and ConvNeXt (l.325-327)
rep(d, 'method', 'normally-off modules such as the ConvNeXt pointwise layer',
    'normally-off modules such as feed-forward and ConvNeXt')
# F15 method: drop unsupported "at nearly the same cost"
rep(d, 'method', 'as a Conformer block at nearly the same cost.',
    'as a Conformer block.')
# F16 takeaways[0]: "approach" per l.529-530
rep(d['results_takeaways'][0], 'claim', 'first model to match',
    'first model to approach')
# F17 limitations: paper l.936 says BiasNorm
rep(d, 'limitations', 'Adam even needs per-module LayerNorm',
    'Adam even needs per-module BiasNorm')
# F18 experiments: paper l.1496 says "comparable" with E-Branchformer-L
rep(d, 'experiments',
    'beating Squeezeformer, Branchformer/E-Branchformer and reproduced Conformers '
    'at 30-60% of the FLOPs',
    'beating Squeezeformer, Branchformer and reproduced Conformers at 30-60% of the '
    'FLOPs, and comparable to E-Branchformer-L')
# F19 self_check[2]: BiasNorm per l.936
rep(d['self_check'][2], 'a', 'every module gets its own LayerNorm',
    'every module gets its own BiasNorm')
# F20 self_check[1]: paper l.921-923 "the WERs are not improved"
rep(d['self_check'][1], 'a', 'is clearly worse than the base',
    'is no better than the base')

out = json.dumps(d, indent=2, ensure_ascii=False)
json.loads(out)  # sanity
open(P, 'w').write(out)
print(f'applied {len(applied)} fixes:')
for a in applied:
    print(' -', a)
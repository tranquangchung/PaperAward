import json

p = 'data/papers/vision/vjepa21-arxiv2026.json'
with open(p) as f:
    ls = f.read().split('\n')

# block A: L_dense entry, lines 249-267 (0-based 248:267)
assert ls[248].strip() == '{', 'A start'
assert '{dense}' in ls[249], 'A latex'
assert ls[266].strip() == '},', 'A end'
# block B: lambda_i entry, lines 268-290 (0-based 267:290)
assert ls[267].strip() == '{', 'B start'
assert 'lambda_i' in ls[268], 'B latex'
assert ls[289].strip() == '},', 'B end'

ls[248:290] = ls[267:290] + ls[248:267]
with open(p, 'w') as f:
    f.write('\n'.join(ls))

d = json.load(open(p))
eqs = [e['latex'] for e in d['key_equations']]
assert 'lambda_i' in eqs[2] and 'dense}' in eqs[3], 'order after swap wrong'
print('SWAP OK; order:', [e[:40] for e in eqs])
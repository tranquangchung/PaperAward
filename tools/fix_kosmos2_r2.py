import json

P = 'data/papers/vision/kosmos2-arxiv2023.json'
d = json.load(open(P))

# --- Fix 1: pseudocode (plain string) - boxes discretized via corner bins, two tokens
old1 = '        loc = [bin_token(center(box)) for box in boxes]  # 32x32 grid\n        emit(f"<p>{expr}</p><box>{loc}</box>")'
new1 = ('        loc = [(bin_idx(tl(box)), bin_idx(br(box))) for box in boxes]  # corner bins, 32x32 grid\n'
        '        emit(f"<p>{expr}</p>" + "".join(f"<box><loc{i}><loc{j}></box>" for i, j in loc))')
assert isinstance(d['pseudocode'], str)
assert d['pseudocode'].count(old1) == 1, d['pseudocode'].count(old1)
d['pseudocode'] = d['pseudocode'].replace(old1, new1)

# --- Fix 2: key_equations[2]['explanation'] duplicated eq 1; describe hyperlink format
old2 = 'Representation formats written from the paper: a box is the two corner-bin tokens between box delimiters, and a span-plus-box pair reads like text plus hyperlink.'
new2 = 'Grounding format from the paper: output starts with a <grounding> token, then each referred span is wrapped in <p>...</p> followed by its box - two location tokens (top-left and bottom-right corner bins) between <box> and </box> - so grounded text reads like text plus hyperlink.'
eq2 = d['key_equations'][2]
assert eq2['explanation'] == old2
eq2['explanation'] = new2

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

# re-verify
d2 = json.load(open(P))
assert new1 in d2['pseudocode']
assert d2['key_equations'][2]['explanation'] == new2
assert d2['key_equations'][1]['explanation'].startswith('Representation formats')
print('OK: 2 fixes applied and re-verified')
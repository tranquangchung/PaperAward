import json

P = 'data/papers/vision/deepcluster-eccv2018.json'
d = json.load(open(P))
fixes = []

figs = d['paper_figures']

# Fix 1: fig2(c) caption must be verbatim (paper L311-313)
c = figs[1]['caption']
assert c.count('(c): influence of k.') == 1
figs[1]['caption'] = c.replace(
    '(c): influence of k.',
    '(c): validation mAP classification performance for various choices of k.')
fixes.append('fig2 caption')

# Fix 2+3: fig4 caption: "1 million" (L375-379) and keep citation marker [64]
c = figs[3]['caption']
assert c.count('11 million') == 1
assert c.count('target filter.') == 1
c = c.replace('11 million', '1 million')
c = c.replace('maximizes the response to a target filter.',
              'maximizes the response to a target filter [64].')
figs[3]['caption'] = c
fixes.append('fig4 caption 1M + [64]')

# Fix 4: results_takeaways[2] "11M" -> "1M" (Table 3: 1M images)
ev = d['results_takeaways'][2]['evidence']
assert ev.count('Trained on 11M YFCC100M images') == 1
d['results_takeaways'][2]['evidence'] = ev.replace(
    'Trained on 11M YFCC100M images', 'Trained on 1M YFCC100M images')
fixes.append('takeaway[2] 1M')

# Fix 5+6: Table 3 row labels + DeepCluster/ImageNet cls value 72.0
rows = d['results_tables'][2]['rows']
r0, r1 = rows[0], rows[1]
assert r1[0] == '11M random YFCC100M images'
r1[0] = '1M random YFCC100M images'
assert r0[0] == 'ImageNet (1.3M images)' and r0[1] == '70.4'
r0[1] = '72.0'
fixes.append('Table3 rows 1M + 72.0')

# Fix 7: pseudocode string field
pc = d['pseudocode']
assert pc.count('YFCC100M 11M') == 1
d['pseudocode'] = pc.replace('YFCC100M 11M', 'YFCC100M 1M')
fixes.append('pseudocode 1M')

# Fix 8: walkthrough[0].detail
w0 = d['walkthrough'][0]['detail']
assert w0.count('11M random YFCC100M Flickr photos') == 1
d['walkthrough'][0]['detail'] = w0.replace(
    '11M random YFCC100M Flickr photos', '1M random YFCC100M Flickr photos')
fixes.append('walkthrough0 1M')

# Fix 9: experiments "11M uncured" -> "1M uncurated"
ex = d['experiments']
assert ex.count('11M uncured Flickr images') == 1
d['experiments'] = ex.replace('11M uncured Flickr images',
                              '1M uncurated Flickr images')
fixes.append('experiments 1M+uncurated')


# Fix 10+11: Oxford55K->Oxford5K, Paris66K->Paris6K everywhere EXCEPT diagram
# Count token occurrences outside diagram first
def count_tok(obj, tok):
    if isinstance(obj, dict):
        return sum(count_tok(v, tok) for v in obj.values())
    if isinstance(obj, list):
        return sum(count_tok(v, tok) for v in obj)
    return obj.count(tok) if isinstance(obj, str) else 0

saved = d.pop('diagram')
before = count_tok(d, 'Oxford55K') + count_tok(d, 'Paris66K')
print('token occurrences outside diagram:', before)
def repl_strings(obj):
    if isinstance(obj, dict):
        for k, v in list(obj.items()):
            if isinstance(v, str):
                if 'Oxford55K' in v or 'Paris66K' in v:
                    obj[k] = v.replace('Oxford55K', 'Oxford5K').replace(
                        'Paris66K', 'Paris6K')
            else:
                repl_strings(v)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            if isinstance(v, str):
                if 'Oxford55K' in v or 'Paris66K' in v:
                    obj[i] = v.replace('Oxford55K', 'Oxford5K').replace(
                        'Paris66K', 'Paris6K')
            else:
                repl_strings(v)

assert before == 8, f'expected 8 Oxford55K/Paris66K occurrences, got {before}'
repl_strings(d)
after = count_tok(d, 'Oxford55K') + count_tok(d, 'Paris66K')
assert after == 0, f'replacements left {after} occurrences'
d['diagram'] = saved
fixes.append('Oxford5K/Paris6K x4 sites')

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)

print('applied:', fixes)
# verify no strays outside diagram
import re
raw = open(P).read()
for tok in ['Oxford55K', 'Paris66K']:
    hits = [m.start() for m in re.finditer(tok, raw)]
    print(tok, 'raw hits (incl diagram):', len(hits))
print('11M raw hits:', len(re.findall(r'11M', raw)))
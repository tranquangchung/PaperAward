import json

p = 'data/papers/vision/slot-attention-neurips2020.json'
d = json.load(open(p))
n = 0

# 1. tldr speedup 5x -> 7x (tex 278: ~24h vs ~7 days)
old, new = 'roughly 5x faster', 'roughly 7x faster'
assert d['tldr'].count(old) == 1
d['tldr'] = d['tldr'].replace(old, new); n += 1

# 2. remember[2]: only help -> mainly help (tex 319)
old, new = 'extra ones only help crowded scenes', 'extra ones mainly help crowded scenes'
assert d['remember'][2].count(old) == 1
d['remember'][2] = d['remember'][2].replace(old, new); n += 1

# 3. toy_example: 4096 -> 16384 (128x128 SAME-padded convs preserved)
old, new = 'say, 4096 feature vectors', 'say, 16384 feature vectors'
assert d['toy_example'].count(old) == 1
d['toy_example'] = d['toy_example'].replace(old, new); n += 1

# 4. experiments: 70K images -> per-dataset (tex 235: 60K for Multi-dSprites/Tetrominoes)
old = 'MSE reconstruction loss only on 70K images and is scored'
new = 'MSE reconstruction loss only on 70K images (60K for Multi-dSprites and Tetrominoes) and is scored'
assert d['experiments'].count(old) == 1
d['experiments'] = d['experiments'].replace(old, new); n += 1

# 5. experiments: K=7 for all -> per-dataset K (tex 242)
old = '(K=7, T=3, batch 64, 500K steps on a single V100)'
new = '(T=3, batch 64, 500K steps on a single V100; K=7 for CLEVR6, 6 for Multi-dSprites, 4 for Tetrominoes)'
assert d['experiments'].count(old) == 1
d['experiments'] = d['experiments'].replace(old, new); n += 1

# 6. experiments: 5x -> 7x (tex 278)
old = 'roughly 5x faster'
assert d['experiments'].count(old) == 1
d['experiments'] = d['experiments'].replace(old, 'roughly 7x faster'); n += 1

# 7. results_takeaways[0]: 5x -> 7x (tex 278)
old = 'about 5x faster'
assert d['results_takeaways'][0]['claim'].count(old) == 1
d['results_takeaways'][0]['claim'] = d['results_takeaways'][0]['claim'].replace(old, 'about 7x faster'); n += 1

json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
print('applied', n, 'fixes')
import io
p = 'data/papers/vision/dinov2-tmlr2024.json'
s = io.open(p, encoding='utf-8').read()

# Edit A: takeaway 1 - "400M text-image pairs" is not in the paper
old_a = 'matching or beating CLIP ViT-L/14 (84.3 / 79.8) trained on 400M text-image pairs.'
new_a = 'matching or beating the weakly-supervised CLIP ViT-L/14 (84.3 / 79.8).'
assert s.count(old_a) == 1
s = s.replace(old_a, new_a)

# Edit B: toy step 2 - retrieval is top-k, not a 0.6 similarity threshold
old_b = 'the pipeline scans 1.3B raw web images and keeps ones similar (> 0.6) to a seed.'
new_b = 'the pipeline indexes 1.3B raw web images and keeps the 4 nearest neighbors of each seed.'
assert s.count(old_b) == 1
s = s.replace(old_b, new_b)

# Edit C: pseudocode step 2 - same fix, threshold loop -> top-k retrieval per seed
old_c = ('for img in pool:                                      # Step 2 - retrieve toward curated seeds\\n'
         '    if cos_sim(encoder(img), nearest_curated(img)) > 0.6:\\n'
         '        keep(img)                                     # seeds: ImageNet-22k, landmarks, fine-grained\\n')
new_c = ('index = build_index(pool)                             # Step 2 - retrieve toward curated seeds\\n'
         'for seed in curated_seeds:                            # seeds: ImageNet-22k, landmarks, fine-grained\\n'
         '    for img in index.knn(embed(seed), k=4):\\n'
         '        keep(img)                                     # top-4 neighbors per query, cosine sim\\n')
assert s.count(old_c) == 1, s.count(old_c)
s = s.replace(old_c, new_c)

io.open(p, 'w', encoding='utf-8').write(s)
print('OK')
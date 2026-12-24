import io
p = 'data/papers/vision/unet-miccai2015.json'
s = io.open(p, encoding='utf-8').read()

# Toy arithmetic: two 3x3 valid convs on 64x64 -> 60x60 (64-2, then 62-2); pool -> 30x30.
reps = [
    ('two 3x3 valid convolutions -> 62x62x64', 'two 3x3 valid convolutions -> 60x60x64'),
    ('stride 2 -> 31x31x128', 'stride 2 -> 30x30x128'),
    ('upsample 31x31x128 -> 62x62x128', 'upsample 30x30x128 -> 60x60x128'),
    ('halves channels -> 62x62x64', 'halves channels -> 60x60x64'),
    ('Concatenate the skip -> 62x62x128', 'Concatenate the skip -> 60x60x128'),
]
for old, new in reps:
    assert s.count(old) == 1, (old, s.count(old))
    s = s.replace(old, new)

io.open(p, 'w', encoding='utf-8').write(s)
print('OK')
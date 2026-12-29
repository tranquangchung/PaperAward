import json

p = 'data/papers/vision/hvi-cvpr2025.json'
raw = open(p).read()

# Fix 4: method field Eq.4 -- k/sqrt(...) -> k-th root (paper Eq.4, sec/3_HVI.tex:66)
old1 = r'C_k(x) = \\frac{k}{\\sqrt{\\sin(\\pi I_{max}(x) / 2) + \\varepsilon}}$'
new1 = r'C_k(x) = \\sqrt[k]{\\sin(\\pi I_{max}(x) / 2) + \\varepsilon}$'
assert raw.count(old1) == 1, f'old1 count={raw.count(old1)}'
raw = raw.replace(old1, new1)

# Fix 5: why_it_matters 4 dB misattribution (Table 4 axis groups: color-only delta +1.496)
old2 = 'the same UNet gains 4 dB on LOLv2-Real just by moving from sRGB to HVI'
new2 = ('on LOLv2-Real the ablation\'s color-space rows gain about 1.5 dB from sRGB to HVI, '
        'with structure and loss adding the rest to reach 24.111 dB PSNR')
assert raw.count(old2) == 1, f'old2 count={raw.count(old2)}'
raw = raw.replace(old2, new2)

json.loads(raw)  # validity check
open(p, 'w').write(raw)
print('both fixes applied')
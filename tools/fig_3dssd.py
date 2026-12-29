import fitz, os

d = fitz.open('.cache/2002.10187.pdf')
outdir = 'assets/figs/3dssd-cvpr2020'
os.makedirs(outdir, exist_ok=True)

jobs = [
    ('fig1_framework.png', 3, fitz.Rect(40, 50, 572, 172)),
    ('fig2_shifting.png', 3, fitz.Rect(40, 224, 292, 322)),
    ('fig3_backbone.png', 4, fitz.Rect(40, 32, 572, 194)),
    ('fig4_qualitative.png', 7, fitz.Rect(40, 62, 572, 224)),
    ('fig5_sampling_compare.png', 7, fitz.Rect(40, 253, 572, 404)),
]

mat = fitz.Matrix(2.2, 2.2)
for name, pno, rect in jobs:
    pix = d[pno].get_pixmap(matrix=mat, clip=rect)
    pix.save(os.path.join(outdir, name))
    print(f'{name}: {pix.width}x{pix.height}')
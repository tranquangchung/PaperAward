import fitz, os

d = fitz.open('.cache/1912.02424.pdf')
outdir = 'assets/figs/atss-cvpr2020'
os.makedirs(outdir, exist_ok=True)

jobs = [
    # (name, page_idx, rect, caption_y)
    ('fig1_pos_neg_definition.png', 3, fitz.Rect(40, 45, 292, 186)),
    ('fig2_regression_box_point.png', 3, fitz.Rect(300, 45, 565, 167)),
    ('fig3_atss_illustration.png', 5, fitz.Rect(40, 45, 292, 178)),
]

mat = fitz.Matrix(2.2, 2.2)
for name, pno, rect in jobs:
    pix = d[pno].get_pixmap(matrix=mat, clip=rect)
    path = os.path.join(outdir, name)
    pix.save(path)
    print(f'{name}: {pix.width}x{pix.height}')
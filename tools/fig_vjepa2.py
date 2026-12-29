import pymupdf
import os

doc = pymupdf.open('/data/tranquangchung/workspace/My_App/PaperAward/.cache/2506.09985.pdf')
out = '/data/tranquangchung/workspace/My_App/PaperAward/assets/figs/vjepa2-arxiv2025'
os.makedirs(out, exist_ok=True)
mat = pymupdf.Matrix(2.2, 2.2)
crops = [
    ('fig1_overview.png', 1, (40, 60, 572, 292)),
    ('fig5_model_scaling.png', 7, (40, 55, 572, 211)),
    ('fig6_ac_training.png', 9, (40, 55, 572, 332)),
    ('fig10_pickplace.png', 13, (40, 55, 572, 246)),
]
for name, pidx, rect in crops:
    pix = doc[pidx].get_pixmap(matrix=mat, clip=pymupdf.Rect(*rect))
    pix.save(os.path.join(out, name))
    print(name, pix.width, pix.height)
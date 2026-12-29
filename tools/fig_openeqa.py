import pymupdf, os
d = pymupdf.open('.cache/openeqa-cvpr2024.pdf')
out = 'assets/figs/openeqa-cvpr2024'
os.makedirs(out, exist_ok=True)
jobs = [
    ('fig1_teaser.png', 0, pymupdf.Rect(45, 315, 570, 622)),
    ('fig2_dataset.png', 2, pymupdf.Rect(40, 420, 575, 655)),
    ('fig3_llmmatch.png', 4, pymupdf.Rect(50, 45, 560, 285)),
    ('fig4_agents.png', 5, pymupdf.Rect(45, 485, 570, 670)),
    ('fig5_categories.png', 8, pymupdf.Rect(45, 45, 570, 325)),
]
for name, pno, rect in jobs:
    pix = d[pno].get_pixmap(matrix=pymupdf.Matrix(2.2, 2.2), clip=rect)
    pix.save(os.path.join(out, name))
    print(name, pix.width, pix.height)
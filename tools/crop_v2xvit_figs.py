import os
from PIL import Image

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2203.10638"
out = "/data/tranquangchung/workspace/My_App/PaperAward/assets/figs/v2x-vit-eccv2022"
os.makedirs(out, exist_ok=True)

# (page file, crop box l,t,r,b)
crops = [
    ("fig1.png", "page2.png", (100, 75, 760, 260)),
    ("fig2.png", "page3.png", (95, 45, 775, 275)),
    ("fig3.png", "page6.png", (65, 42, 815, 285)),
    ("fig4.png", "page10.png", (65, 50, 805, 268)),
    ("fig5.png", "page12.png", (65, 50, 805, 250)),
    ("fig6.png", "page13.png", (65, 50, 805, 335)),
    ("fig7.png", "page13.png", (65, 460, 805, 638)),
]
for name, page, box in crops:
    im = Image.open(os.path.join(src, page))
    im.crop(box).save(os.path.join(out, name))
    print(name, im.crop(box).size)
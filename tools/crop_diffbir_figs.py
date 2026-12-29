import os
from PIL import Image

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2308.15070"
out = "/data/tranquangchung/workspace/My_App/PaperAward/assets/figs/diffbir-eccv2024"
os.makedirs(out, exist_ok=True)

# (page file, crop box l,t,r,b)
crops = [
    ("fig1.png", "page1.png", (95, 478, 1170, 1000)),   # teaser comparisons
    ("fig2.png", "page3.png", (628, 140, 1168, 615)),   # condition effects
    ("fig3.png", "page4.png", (95, 125, 1168, 435)),    # two-stage pipeline
    ("fig4.png", "page5.png", (85, 145, 1140, 684)),    # IRControlNet + variants
    ("fig5.png", "page6.png", (100, 125, 625, 495)),    # training loss curves
    ("fig6.png", "page7.png", (95, 135, 1168, 515)),    # region-adaptive guidance
]
for name, page, box in crops:
    im = Image.open(os.path.join(src, page))
    im.crop(box).save(os.path.join(out, name))
    print(name, im.crop(box).size)
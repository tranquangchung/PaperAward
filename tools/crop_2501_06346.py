import os
from PIL import Image

cache = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2501.06346"
out = "/data/tranquangchung/workspace/My_App/PaperAward/assets/figs/llm-grammatical-concepts-naacl2025"
os.makedirs(out, exist_ok=True)

crops = {
    "fig1.png": ("page1.png", (610, 415, 1140, 778)),
    "fig2.png": ("page4.png", (150, 110, 1095, 430)),
    "fig3.png": ("page5.png", (155, 120, 1090, 395)),
    "fig4.png": ("page5.png", (140, 505, 615, 748)),
    "fig5.png": ("page7.png", (150, 110, 1095, 390)),
    "fig6.png": ("page7.png", (145, 580, 620, 803)),
}
for name, (src, box) in crops.items():
    im = Image.open(os.path.join(cache, src))
    im.crop(box).save(os.path.join(out, name))
    print(name, im.crop(box).size)
import os
from PIL import Image

src_dir = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/1712.06651"
out_dir = "/data/tranquangchung/workspace/My_App/PaperAward/assets/figs/objects-sound-eccv2017"
os.makedirs(out_dir, exist_ok=True)

# (page, box, name)
crops = [
    ("page2.png",  (160, 90, 715, 295),  "fig1"),
    ("page4.png",  (50, 68, 820, 525),  "fig2"),
    ("page7.png",  (50, 78, 820, 560),   "fig3"),
    ("page10.png", (195, 72, 675, 568),  "fig4"),
    ("page12.png", (90, 78, 775, 488),   "fig5"),
    ("page14.png", (110, 78, 740, 562),  "fig7"),
]

for page, box, name in crops:
    img = Image.open(os.path.join(src_dir, page))
    crop = img.crop(box)
    crop.save(os.path.join(out_dir, f"{name}.png"))
    print(name, crop.size)
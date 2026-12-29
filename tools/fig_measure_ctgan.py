from PIL import Image
import numpy as np

im = Image.open("assets/figs/ctgan-neurips2019/fig2.png").convert("RGB")
a = np.asarray(im)
r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
navy = (r < 140) & (g < 140) & (b < 170) & (g < r + 40)  # exclude green arrows
def bbox(name, x0, y0, x1, y1, m=navy):
    sub = m[y0:y1, x0:x1]
    ys, xs = np.where(sub)
    if len(xs) == 0:
        print(name, "EMPTY"); return
    print(name, "x", x0 + xs.min(), x0 + xs.max(), "y", y0 + ys.min(), y0 + ys.max())

bbox("box1_rect", 95, 55, 300, 148)
bbox("box2_rect", 302, 55, 512, 148)
bbox("cap2_txt", 302, 148, 545, 200)
bbox("pick_txt", 100, 175, 470, 230)
bbox("circ_txt", 538, 60, 730, 135)   # circles strokes are colored (pink/blue), maybe not navy
bbox("D1D2_txt", 538, 132, 730, 165)
bbox("z_txt", 735, 75, 920, 160)
bbox("gen_txt", 590, 180, 880, 245)
bbox("realrow_txt", 255, 228, 605, 295)
bbox("pararow_txt", 545, 228, 880, 295)
bbox("critic_txt", 430, 300, 670, 360)
bbox("score_txt", 470, 360, 610, 402)
# non-navy colored mask for circles (pink/blue strokes)
col = ((r > 150) & (g < 150) & (b < 150)) | ((b > 150) & (r < 150))
bbox("circles_col", 538, 60, 730, 132, m=col)
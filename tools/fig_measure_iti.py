from PIL import Image
import numpy as np

im = np.array(Image.open('assets/figs/iti-neurips2023/Figure_2.png').convert('RGB')).astype(int)
r, g, b = im[..., 0], im[..., 1], im[..., 2]

# dark-blue cell density per row inside heatmap grid x278-707
db = (b > 90) & (b > r + 40) & (r < 90) & (g < 140)
dens = db[:, 278:708].sum(axis=1)
top = np.argsort(dens)[-12:]
print('darkest rows y:', sorted(top.tolist()), 'dens', sorted(dens[top].tolist(), reverse=True))
# contiguous dark band around y~300
band = [y for y in range(200, 420) if dens[y] > 200]
print('band>200:', min(band), max(band))

# contour cloud inside box (exclude legend zone x>1170 y<170 and spines)
blue = (b > 150) & (b > r + 40) & (g > r)
orange = (r > 200) & (r > b + 40) & (g > 100) & (g < 200)
curves = blue | orange
m = np.zeros_like(curves)
m[168:489, 941:1313] = True
m2 = curves & m
ys, xs = np.where(m2)
print('cloud in box', xs.min(), ys.min(), xs.max(), ys.max())
# column extent left of legend only
m3 = np.zeros_like(curves)
m3[168:489, 941:1175] = True
ys, xs = np.where(curves & m3)
print('cloud left of legend x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
m4 = np.zeros_like(curves)
m4[168:489, 1175:1313] = True
ys, xs = np.where(curves & m4)
print('cloud right of legend x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
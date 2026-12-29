import sys
from PIL import Image
import numpy as np

path = sys.argv[1]
im = np.array(Image.open(path).convert("RGB")).astype(int)
r, g, b = im[:, :, 0], im[:, :, 1], im[:, :, 2]
mask = (r > 200) & (100 < g) & (g < 190) & (b < 100)
if not mask.any():
    print(path, "NO BORDER")
    sys.exit(0)
ys, xs = np.where(mask)
h, w = mask.shape
print(f"{path} x:({xs.min()/w:.3f},{xs.max()/w:.3f}) y:({ys.min()/h:.3f},{ys.max()/h:.3f})")
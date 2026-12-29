import sys
import numpy as np
from PIL import Image

img = sys.argv[1]
im = np.array(Image.open(img).convert('RGB'))
H, W, _ = im.shape
print('size', W, 'x', H)
mask = im.min(axis=2) < 200
N = 20
for gy in range(N):
    row = ''
    for gx in range(N):
        f = mask[gy*H//N:(gy+1)*H//N, gx*W//N:(gx+1)*W//N].mean()
        row += ' .:*#'[min(4, int(f*10))]
    print('%.2f %s' % (gy/N, row))
print('     ' + ''.join(str(int(x/2)) for x in range(N)))
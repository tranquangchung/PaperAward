import sys
from PIL import Image

path = sys.argv[1]
im = Image.open(path).convert('RGB')
W, H = im.size
px = im.load()

colors = {
    'orange': (230, 126, 34),
    'yellow': (241, 196, 15),
    'green':  (46, 204, 113),
    'magenta': (231, 84, 231),
    'blue':   (52, 152, 219),
}

def close(c, t, tol=40):
    return abs(c[0]-t[0]) <= tol and abs(c[1]-t[1]) <= tol and abs(c[2]-t[2]) <= tol

counts = {k: [0, 0, 0, 0, 0] for k in colors}  # x0,y0,x1,y1,n
for y in range(H):
    for x in range(W):
        c = px[x, y]
        for k, t in colors.items():
            if close(c, t):
                b = counts[k]
                if x < b[0] or b[4] == 0: b[0] = x
                if y < b[1] or b[4] == 0: b[1] = y
                if x > b[2]: b[2] = x
                if y > b[3]: b[3] = y
                b[4] += 1
                break

for k, b in counts.items():
    if b[4]:
        print(f'{k}: x {b[0]/W:.3f}-{b[2]/W:.3f}  y {b[1]/H:.3f}-{b[3]/H:.3f}  n={b[4]}')
    else:
        print(k, 'none')
import json, sys
from PIL import Image

pid = sys.argv[1]
data = json.load(open(f"data/papers/{__import__('glob').glob(f'data/papers/*/{pid}.json')[0].split('/')[-2]}/{pid}.json"))
steps = data["figure_anim"]["steps"]
for i, st in enumerate(steps, 1):
    img = Image.open(f".cache/figanim/{pid}/step{i}.png").convert("RGB")
    w, h = img.size
    px = img.load()
    minx, miny, maxx, maxy = w, h, 0, 0
    n = 0
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if abs(r-245) < 30 and abs(g-158) < 30 and abs(b-11) < 30:
                n += 1
                if x < minx: minx = x
                if y < miny: miny = y
                if x > maxx: maxx = x
                if y > maxy: maxy = y
    focus = st["focus"]
    if n == 0:
        print(f"step{i}: NO-ORANGE focus={focus if focus else '[]'}")
        continue
    got = [round(minx/w, 3), round(miny/h, 3), round(maxx/w, 3), round(maxy/h, 3)]
    print(f"step{i}: png={got} json={focus} n={n}")
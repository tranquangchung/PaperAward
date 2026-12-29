import json
import pymupdf

PDF = '.cache/pdfs/1806.10758.pdf'
OUT = 'assets/figs/benchmark-interpretability-neurips2019'
PAPER = 'data/papers/ml/benchmark-interpretability-neurips2019.json'
Z = 3.0
PAD = 6

FIGS = [
    ('fig1', 2, (95, 60, 515, 336)),
    ('fig2', 4, (95, 60, 515, 211)),
    ('fig4', 7, (95, 258, 515, 550)),
]

paper = json.load(open(PAPER))
caps = {f['file'].split('/')[-1].replace('.png', ''): f['caption']
        for f in paper['paper_figures']}

doc = pymupdf.open(PDF)
manifest = {}
for name, pno, (x0, y0, x1, y1) in FIGS:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=pymupdf.Rect(x0, y0, x1, y1))
    w, h = pix.width, pix.height
    minx, miny, maxx, maxy = w, h, 0, 0
    for py in range(0, h, 2):
        for px in range(0, w, 2):
            r, g, b, *_ = pix.pixel(px, py)
            if r < 240 or g < 240 or b < 240:
                minx = min(minx, px); maxx = max(maxx, px)
                miny = min(miny, py); maxy = max(maxy, py)
    if maxx <= minx or maxy <= miny:
        print(f'{name}: no ink found!')
        continue
    sub = pymupdf.Rect(x0 + (minx - PAD) / Z, y0 + (miny - PAD) / Z,
                       x0 + (maxx + PAD) / Z, y0 + (maxy + PAD) / Z)
    sub &= page.rect
    pix2 = page.get_pixmap(matrix=pymupdf.Matrix(Z, Z), clip=sub)
    path = f'{OUT}/{name}.png'
    pix2.save(path)
    manifest[name] = {'caption': caps[name], 'page': pno + 1,
                      'rect': [round(v, 1) for v in sub], 'size': [pix2.width, pix2.height]}
    print(f'{name}: {pix2.width}x{pix2.height} from {manifest[name]["rect"]}')

json.dump(manifest, open(f'{OUT}/manifest.json', 'w'), indent=1)
print('manifest written')
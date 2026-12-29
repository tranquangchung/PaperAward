import json
import pymupdf

PDF = '.cache/pdfs/2207.08051.pdf'
OUT = 'assets/figs/satmae-neurips2022'
PAPER = 'data/papers/ml/satmae-neurips2022.json'
Z = 3.0
PAD = 6

# (json stem, 0-indexed page, crop window around the figure only)
FIGS = [
    ('fig1-overview',       1, (120,  68, 492, 275)),
    ('fig2-patch-encodings', 3, (105, 250, 270, 407)),
    ('fig3-masking',        4, (108,  68, 504, 243)),
    ('fig4-reconstruction', 8, (104, 260, 508, 466)),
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
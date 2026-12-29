import os, urllib.request
from PIL import Image

BASE = 'https://arxiv.org/html/2404.19756v5/'
OUT = 'assets/figs/kan-iclr2025/'
FIGS = {
    'fig0_mlp_vs_kan.png': 'kan_mlp.png',
    'fig2_spline_notation.png': 'figs/spline_notation.png',
    'fig2_symbolic_regression.png': 'figs/sr.png',
    'fig4_knot_signature.png': 'figs/math.png',
    'fig6_decision_tree.png': 'figs/decision_tree.png',
}
os.makedirs(OUT, exist_ok=True)
for out, path in FIGS.items():
    raw = '/tmp/kan_dl_' + out
    urllib.request.urlretrieve(BASE + path, raw)
    im = Image.open(raw)
    if im.width > 2200:
        h = int(im.height * 2200 / im.width)
        im = im.resize((2200, h), Image.LANCZOS)
    if im.mode in ('RGBA', 'LA', 'P'):
        bg = Image.new('RGB', im.size, (255, 255, 255))
        im2 = im.convert('RGBA')
        bg.paste(im2, mask=im2.split()[-1])
        im = bg
    q = im.quantize(colors=256, method=Image.MEDIANCUT)
    q.save(OUT + out, optimize=True)
    print(out, im.size, os.path.getsize(OUT + out))
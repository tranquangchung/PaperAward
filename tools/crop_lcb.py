from PIL import Image
im = Image.open('assets/figs/livecodebench-iclr2025/fig3.png').convert('RGB')
crops = {
    'crop_top.png': (140, 80, 1460, 430),
    'crop_bl.png': (0, 490, 790, 814),
    'crop_br.png': (790, 490, 1544, 814),
}
for name, box in crops.items():
    c = im.crop(box)
    c = c.resize((c.width * 2, c.height * 2), Image.LANCZOS)
    c.save('.cache/figanim/livecodebench-iclr2025/' + name)
    print(name, box, c.size)
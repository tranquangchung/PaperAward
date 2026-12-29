from PIL import Image
import shutil, os

p = "assets/figs/concept-bottleneck-models-icml2020/teaser.png"
src = Image.open(p)
print("mode:", src.mode, "size:", src.size)
if src.mode in ("RGBA", "LA", "P"):
    rgba = src.convert("RGBA")
    alpha = rgba.split()[-1]
    mn, mx = alpha.getextrema()
    print("alpha extrema:", mn, mx)
    if mn < 250:
        bak = ".cache/figs/concept-bottleneck-models-icml2020/teaser_rgba_orig.png"
        os.makedirs(os.path.dirname(bak), exist_ok=True)
        if not os.path.exists(bak):
            shutil.copy2(p, bak)
            print("backup written:", bak)
        bg = Image.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[-1])
        bg.save(p)
        print("flattened over white, saved as RGB")
    else:
        print("opaque, nothing to do")
else:
    print("no alpha channel, nothing to do")
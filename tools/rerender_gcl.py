"""Re-render hml2184 figures 2-4 with hand-tuned clips (no header/caption bleed)."""
import io
import pymupdf
from PIL import Image, ImageChops

PDF = ".cache/figs/1603.00448/paper.pdf"
ZOOM = 2.5
CLIPS = {
    "Figure_2.png": (5, (304, 60, 550, 340)),
    "Figure_3.png": (6, (304, 62, 549, 187)),
    "Figure_4.png": (10, (304, 68, 549, 162)),
}


def trim(img):
    bg = Image.new("RGB", img.size, (255, 255, 255))
    bbox = ImageChops.difference(img.convert("RGB"), bg).getbbox()
    if bbox:
        pad = 8
        img = img.crop((max(0, bbox[0] - pad), max(0, bbox[1] - pad),
                        min(img.width, bbox[2] + pad), min(img.height, bbox[3] + pad)))
    return img


doc = pymupdf.open(PDF)
for name, (pno, box) in CLIPS.items():
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(ZOOM, ZOOM), clip=pymupdf.Rect(*box))
    img = trim(Image.open(io.BytesIO(pix.tobytes("png"))))
    out = f"assets/figs/hml2184/{name}"
    img.save(out)
    print(out, img.size)
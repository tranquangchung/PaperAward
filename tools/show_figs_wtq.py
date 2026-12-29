import fitz, sys
doc = fitz.open(".cache/1508.00305.pdf")
for i, page in enumerate(doc):
    t = page.get_text()
    if "Sizes of the highest-scoring" in t or "different beam sizes" in t:
        pix = page.get_pixmap(dpi=110)
        out = f".cache/wtq_page{i}.png"
        pix.save(out)
        print(out, i)
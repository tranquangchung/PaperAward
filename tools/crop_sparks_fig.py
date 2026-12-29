import pymupdf

doc = pymupdf.open(".cache/2303.12712.pdf")
target = "Preliminary examples of GPT-4"
for i, pg in enumerate(doc):
    blocks = pg.get_text("blocks")
    for b in blocks:
        if target in b[4]:
            print("page", i, "caption rect", [round(v, 1) for v in b[:4]])
            print(repr(b[4][:120]))
            cap_top = b[1]
            # crop from top margin down to just above caption, full width
            clip = pymupdf.Rect(50, 60, pg.rect.width - 50, cap_top - 4)
            pix = pg.get_pixmap(dpi=200, clip=clip)
            pix.save("assets/figs/sparks-arxiv2023/fig-1-1.png")
            print("saved", pix.width, pix.height)
            raise SystemExit
print("not found")
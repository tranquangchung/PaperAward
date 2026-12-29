import sys, pymupdf
doc = pymupdf.open(".cache/mmvet.pdf")
targets = ["Figure 1:", "Figure 2:", "Table 1:", "Table 2:", "Table 4:", "Table 6:", "Table 8:"]
for pno in range(len(doc)):
    page = doc[pno]
    txt = page.get_text("dict")
    for block in txt["blocks"]:
        for line in block.get("lines", []):
            for span in line["spans"]:
                t = span["text"].strip()
                for tg in targets:
                    if t.startswith(tg):
                        r = span["bbox"]
                        print(f"p{pno} {tg!r} bbox={r[0]:.0f},{r[1]:.0f},{r[2]:.0f},{r[3]:.0f} page={page.rect.width:.0f}x{page.rect.height:.0f}")
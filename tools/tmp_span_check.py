import pymupdf
doc = pymupdf.open(".cache/1807.01774.pdf")
for pno in range(min(4, len(doc))):
    page = doc[pno]
    d = page.get_text("dict")
    for block in d["blocks"]:
        for line in block.get("lines", []):
            texts = "".join(s["text"] for s in line["spans"])
            if "initial budget" in texts or ("bmax" in texts and "run SH" in texts):
                for s in line["spans"]:
                    print(f"p{pno} size={s['size']:.1f} bbox_y={s['bbox'][1]:.1f} {s['text']!r}")
                print("---")
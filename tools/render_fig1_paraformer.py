import fitz

doc = fitz.open(".cache/2206.08317.pdf")
for pno in range(len(doc)):
    page = doc[pno]
    hits = page.search_for("Analysis of different error types")
    if hits:
        rect = hits[0]
        # figure sits above the caption; take the upper part of that column
        clip = fitz.Rect(280, max(0, rect.y0 - 280), page.rect.x1 - 10, rect.y1 + 10)
        pix = page.get_pixmap(matrix=fitz.Matrix(4, 4), clip=clip)
        out = ".cache/paraformer_fig1.png"
        pix.save(out)
        print(f"page {pno + 1} -> {out} {pix.width}x{pix.height}")
        break
else:
    print("caption not found")
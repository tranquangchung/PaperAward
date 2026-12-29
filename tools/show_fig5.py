import fitz
doc = fitz.open(".cache/1805.02023.pdf")
for pno in range(len(doc)):
    page = doc[pno]
    if "F1 against sentence length" in page.get_text():
        pix = page.get_pixmap(dpi=150)
        pix.save(".cache/lattice_fig5_page.png")
        print("page", pno, "saved", pix.width, pix.height)
        break
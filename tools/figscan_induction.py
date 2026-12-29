import fitz
doc = fitz.open(".cache/induction-heads-2209.11895.pdf")
for pno in range(len(doc)):
    for r in doc[pno].search_for("Figure "):
        # get text starting at the rect
        clip = fitz.Rect(r.x0, r.y0 - 2, r.x0 + 500, r.y1 + 2)
        txt = doc[pno].get_textbox(clip).replace("\n", " ")[:100]
        print(pno + 1, round(r.x0), round(r.y0), repr(txt))
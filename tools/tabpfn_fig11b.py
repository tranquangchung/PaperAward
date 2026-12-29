import pymupdf

doc = pymupdf.open(".cache/2207.01848/paper.pdf")
page = doc[20]
for b in page.get_text("blocks"):
    txt = b[4]
    if "absolute ROC AUC" in txt:
        print(repr(b[:4]))
        print(repr(txt[-260:]))
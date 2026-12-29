import pymupdf

doc = pymupdf.open(".cache/2207.01848/paper.pdf")
for i, page in enumerate(doc):
    t = page.get_text()
    if "absolute ROC AUC" in t:
        idx = t.find("Figure 11")
        if idx == -1:
            idx = t.find("absolute ROC AUC") - 500
        print(f"--- page {i+1} ---")
        print(t[max(0, idx): idx + 900])
        break
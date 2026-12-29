import fitz
doc = fitz.open(".cache/2207.01848/paper.pdf")
for i in (7,):
    page = doc[i]
    for b in page.get_text("blocks"):
        t = b[4]
        if "Mean AUC OVO" in t or "AutoGluon" in t or "TabPFN" in t:
            print(f"--- block bbox=({b[0]:.0f},{b[1]:.0f},{b[2]:.0f},{b[3]:.0f}) ---")
            print(t[:400])
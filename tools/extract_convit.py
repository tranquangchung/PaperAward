import fitz, sys
doc = fitz.open(".cache/2103.10697.pdf")
with open("/tmp/claude-0/cv.txt", "w") as f:
    for i, page in enumerate(doc):
        f.write(page.get_text())
        f.write("\n---PAGE---\n")
print("pages:", len(doc))
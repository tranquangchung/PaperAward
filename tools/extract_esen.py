import fitz
doc = fitz.open(".cache/2502.12147.pdf")
with open("/tmp/claude-0/esen.txt", "w") as f:
    for page in doc:
        f.write(page.get_text())
        f.write("\n---PAGE---\n")
print("pages:", len(doc))
import fitz
doc = fitz.open(".cache/1611.01236.pdf")
with open("/tmp/claude-0/kurakin.txt", "w") as f:
    for page in doc:
        f.write(page.get_text())
        f.write("\n---PAGE---\n")
print("pages:", len(doc))
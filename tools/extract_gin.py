from pypdf import PdfReader
r = PdfReader(".cache/1810.00826.pdf")
with open(".cache/1810.00826.txt", "w") as f:
    for p in r.pages:
        f.write(p.extract_text() or "")
        f.write("\n")
print("pages:", len(r.pages))
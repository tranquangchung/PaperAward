import pymupdf

pdf_path, txt_path = ".cache/2206.14486.pdf", ".cache/2206.14486.txt"
doc = pymupdf.open(pdf_path)
print("pages:", len(doc))
full = []
for i, p in enumerate(doc):
    full.append(f"\n===== PAGE {i+1} =====\n" + p.get_text())
text = "".join(full)
with open(txt_path, "w") as f:
    f.write(text)
print("chars:", len(text))
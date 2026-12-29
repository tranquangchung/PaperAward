import pymupdf

doc = pymupdf.open(".cache/fos-iccv2013.pdf")
parts = []
for i, page in enumerate(doc):
    parts.append(f"\n===== PAGE {i+1} =====\n")
    parts.append(page.get_text())
text = "".join(parts)
with open(".cache/fos-iccv2013.txt", "w") as f:
    f.write(text)
print("pages:", len(doc), "chars:", len(text))
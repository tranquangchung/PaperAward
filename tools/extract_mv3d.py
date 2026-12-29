import fitz
doc = fitz.open("/data/tranquangchung/workspace/My_App/PaperAward/.cache/1611.07759.pdf")
out = []
for page in doc:
    out.append(page.get_text())
text = "\n".join(out)
with open("/data/tranquangchung/workspace/My_App/PaperAward/.cache/1611.07759.txt", "w") as f:
    f.write(text)
print("pages:", len(doc), "chars:", len(text))
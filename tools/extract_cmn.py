import sys
import pymupdf

pdf_path, txt_path = sys.argv[1], sys.argv[2]
doc = pymupdf.open(pdf_path)
print("pages:", len(doc))
full = []
for i, p in enumerate(doc):
    full.append(f"\n===== PAGE {i+1} =====\n" + p.get_text())
text = "".join(full)
with open(txt_path, "w") as f:
    f.write(text)
# venue evidence from front matter / footers
for kw in ["Proceedings of", "Association for Computational Linguistics",
           "ACL-IJCNLP", "ACL 2022", "Findings", "camera-ready", "copyright"]:
    idx = text.find(kw)
    print(f"[{kw}] first_idx={idx}")
    if idx >= 0:
        print("   ctx:", text[max(0, idx-120):idx+160].replace("\n", " | ")[:300])
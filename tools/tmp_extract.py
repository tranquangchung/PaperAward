import fitz
import sys
doc = fitz.open(sys.argv[1])
txt = "\n".join(p.get_text() for p in doc)
open(sys.argv[2], "w").write(txt)
print(len(doc), "pages", len(txt), "chars")

import os
import sys
import pymupdf

doc = pymupdf.open(sys.argv[1])
for xref in (51, 52, 53, 49):
    d = doc.extract_image(xref)
    name = "/tmp/p7_%d.%s" % (xref, d["ext"])
    with open(name, "wb") as f:
        f.write(d["image"])
    print(xref, d["ext"], d["width"], "x", d["height"], os.path.getsize(name), "smask:", d.get("smask"))
import sys
import pymupdf

doc = pymupdf.open(sys.argv[1])
p = doc[7]
print("page rect:", p.rect)
infos = p.get_image_info(xrefs=True)
print("num images:", len(infos))
for i, inf in enumerate(infos):
    bb = [round(v, 1) for v in inf["bbox"]]
    print(i, "xref", inf.get("xref"), "bbox", bb, "size", inf["width"], "x", inf["height"])
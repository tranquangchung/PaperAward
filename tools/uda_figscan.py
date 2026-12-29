import sys

import pymupdf

# usage: python3 tools/uda_figscan.py <pdf> <page>
# prints text-block bboxes starting with "Figure", and drawing-cluster bboxes


def main():
    doc = pymupdf.open(sys.argv[1])
    page = doc[int(sys.argv[2]) - 1]
    print("page rect:", page.rect)
    for b in page.get_text("blocks"):
        txt = b[4].strip().replace("\n", " ")[:60]
        if txt.startswith("Figure"):
            print("CAPTION [%.0f %.0f %.0f %.0f]: %s" % (b[0], b[1], b[2], b[3], txt))
    # cluster vector drawings
    xs0, ys0, xs1, ys1 = [], [], [], []
    for d in page.get_drawings():
        r = d["rect"]
        if r.width < 200 and r.height < 200:
            xs0.append(r.x0)
            ys0.append(r.y0)
            xs1.append(r.x1)
            ys1.append(r.y1)
    if xs0:
        print("draw-cluster [%.0f %.0f %.0f %.0f]" % (min(xs0), min(ys0), max(xs1), max(ys1)))
    for img in page.get_images(full=True):
        print("IMG xref", img[0], page.get_image_rects(img[0]))


if __name__ == "__main__":
    main()
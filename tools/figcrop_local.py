import json
import sys

import pymupdf

# usage: python3 tools/figcrop_local.py <pdf> <spec.json> <outdir>
# spec.json: [{"number": 1, "page": 4, "clip": [x0, y0, x1, y1], "caption": "..."}]
# clips are in PDF points; renders at 3x zoom; writes fig<N>.png + manifest.json


def main():
    pdf_path, spec_path, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    with open(spec_path) as f:
        spec = json.load(f)
    doc = pymupdf.open(pdf_path)
    manifest = []
    for item in spec:
        page = doc[item["page"] - 1]
        clip = pymupdf.Rect(*item["clip"])
        pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
        fname = "fig%d.png" % item["number"]
        pix.save("%s/%s" % (outdir, fname))
        manifest.append({
            "number": item["number"],
            "page": item["page"],
            "caption": item["caption"],
            "clip": item["clip"],
            "file": fname,
            "width": pix.width,
            "height": pix.height,
        })
        print("saved", fname, pix.width, pix.height)
    with open("%s/manifest.json" % outdir, "w") as f:
        json.dump(manifest, f, indent=2)
    print("manifest written")


if __name__ == "__main__":
    main()
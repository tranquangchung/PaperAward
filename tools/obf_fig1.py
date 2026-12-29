#!/usr/bin/env python3
"""Crop Figure 1 (accuracy vs distortion) from the obfuscated-gradients PDF:
union of drawings/images in the band above the caption, plus the caption text,
rendered at 2x. Writes to the given output path."""
import sys
import pymupdf as fitz

pdf, out = sys.argv[1], sys.argv[2]
doc = fitz.open(pdf)
page = doc[5]  # page 6
W = page.rect.width

cap = None
for b in page.get_text("blocks"):
    if b[6] == 0 and b[4].lstrip().startswith("Figure 1"):
        cap = fitz.Rect(b[:4])
        # extend to the caption's full height (last line ends the caption)
        blocks = [fitz.Rect(x[:4]) for x in page.get_text("blocks")
                  if x[6] == 0 and x[0] >= cap.x0 - 5 and x[1] >= cap.y0 - 5
                  and x[1] < 400 and len(x[4].split()) < 40]
        break

# caption continues below: include short blocks under it in same column
col_blocks = [fitz.Rect(x[:4]) for x in page.get_text("blocks")
              if x[6] == 0 and x[0] > cap.x0 - 5 and x[0] < 300 and x[1] > cap.y0]
cap_end = max((r.y1 for r in col_blocks if r.y1 < 330), default=cap.y1 + 30)
cap_rect = fitz.Rect(cap.x0, cap.y0, cap.x1 + 120, cap_end)

# figure band: drawings/images above the caption within the column
gfx = [fitz.Rect(d["rect"]) for d in page.get_drawings()
       if d["rect"].width > 1 or d["rect"].height > 1]
gfx += [fitz.Rect(i["bbox"]) for i in page.get_image_info()]
band = None
for r in gfx:
    if r.y1 <= cap.y0 + 2 and r.x0 > 40 and r.x1 < 320 and r.width < W * 0.6:
        band = r if band is None else band | r
print("caption", [round(v, 1) for v in cap_rect], "fig", band)

top = band.y0 - 4 if band else cap.y0 - 200
clip = fitz.Rect(cap.x0 - 6, top, min(cap_rect.x1 + 6, 296), cap_rect.y1 + 4)
pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), clip=clip)
pix.save(out)
print("wrote", out, pix.width, "x", pix.height)
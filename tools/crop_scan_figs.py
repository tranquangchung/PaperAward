#!/usr/bin/env python3
"""Crop "Figure N" regions out of a SCANNED journal PDF (full-page images).

Scanned PDFs (e.g. ACL Anthology CL issues from 1998) embed one image per
page, so tools/figcrop.py's drawing-band detection finds nothing. This script
uses the OCR text layer instead: it locates the bare "Figure N" caption block
on each page and crops the region between the last body-like block above it
and the caption top.

Usage: python3 tools/crop_scan_figs.py <pdf-path> <out-dir>
Writes fig<N>.png + manifest.json (same shape as figcrop.py) + paper.pdf copy.
Override a crop afterwards with:
  python3 tools/crop_scan_figs.py <pdf> <out> --fix N top,bottom,left,right
LOOK at every PNG before using it.
"""
import json
import os
import re
import shutil
import sys

import pymupdf as fitz

CAP_RE = re.compile(r"^\s*Figure\s*(\d+)\s*(?:\n|$)", re.I)


def body_like(b, W):
    """A real prose block (not header, not garbled figure OCR, not caption)."""
    txt = b[4]
    n_lines = len([ln for ln in txt.split("\n") if ln.strip()])
    n_chars = len(txt.strip())
    if n_chars < 90 or n_lines < 3:
        return False
    # figure-OCR garbage is mostly short lines of symbols; prose has long lines
    longest = max((len(ln) for ln in txt.split("\n")), default=0)
    return longest >= 25 or n_chars / max(n_lines, 1) >= 20


def caption_of(blocks, cap_block):
    """Full original caption: the block plus continuation blocks below it."""
    cap = fitz.Rect(cap_block[:4])
    parts, last = [cap_block[4]], fitz.Rect(cap_block[:4])
    for o in sorted(blocks, key=lambda o: o[1]):
        r = fitz.Rect(o[:4])
        if o is cap_block or r.y0 < last.y0 - 1:
            continue
        if r.y0 - last.y1 > 4 or r.x1 < cap.x0 - 8 or r.x0 > cap.x1 + 8:
            if r.y0 > last.y1 + 4:
                break
            continue
        if CAP_RE.match(o[4]) or o[4].lstrip().startswith("Table"):
            break
        parts.append(o[4])
        last = last | r
    return re.sub(r"\s+", " ", " ".join(parts)).strip()


def crop_one(pdf, out, num_wanted=None, fixes=None):
    doc = fitz.open(pdf)
    seen, man = set(), []
    for page in doc:
        W, H = page.rect.width, page.rect.height
        blocks = [b for b in page.get_text("blocks") if b[6] == 0]
        for b in blocks:
            m = CAP_RE.match(b[4])
            if not m:
                continue
            num = int(m.group(1))
            if num in seen:
                continue
            if num_wanted and num not in num_wanted:
                continue
            cap = fitz.Rect(b[:4])
            full_w = cap.width > 0.55 * W
            cx0, cx1 = (0, W) if full_w else (
                (0, W / 2 + 5) if cap.x1 < W / 2 + 20 else (W / 2 - 5, W))
            # top = bottom of nearest body-like block above the caption,
            # skipping page headers/footers (y1 < 48 or y0 > H - 48)
            top = 48
            for o in blocks:
                r = fitz.Rect(o[:4])
                if r.y1 <= cap.y0 - 2 and r.x1 > cx0 and r.x0 < cx1:
                    if r.y1 < 48 or r.y0 > H - 48:
                        continue
                    if body_like(o, W):
                        top = max(top, r.y1)
            left, right = 28, W - 28
            bottom = cap.y0 - 3
            if fixes and num in fixes:
                top, bottom, left, right = fixes[num]
            region = fitz.Rect(left, top, right, bottom) & page.rect
            if region.height < 30 or region.width < 60:
                continue
            pix = page.get_pixmap(matrix=fitz.Matrix(2.6, 2.6), clip=region)
            fn = f"fig{num}.png"
            pix.save(os.path.join(out, fn))
            man.append({"number": num, "page": page.number + 1,
                        "caption": caption_of(blocks, b),
                        "clip": [round(v, 1) for v in region],
                        "width": region.width, "height": region.height})
            seen.add(num)
    return man


def main():
    pdf, out = sys.argv[1], sys.argv[2]
    fixes = {}
    for i, a in enumerate(sys.argv):
        if a != "--fix":
            continue
        for spec in sys.argv[i + 1:]:
            if spec.startswith("--"):
                break
            n, box = spec.split(":")
            t, bo, l, r = [float(x) for x in box.split(",")]
            fixes[int(n)] = (t, bo, l, r)
    os.makedirs(out, exist_ok=True)
    dst = os.path.join(out, "paper.pdf")
    if os.path.abspath(pdf) != os.path.abspath(dst):
        shutil.copy(pdf, dst)
    man = crop_one(dst, out, fixes=fixes or None)
    json.dump(man, open(os.path.join(out, "manifest.json"), "w"), indent=1)
    for f in man:
        print(f"Figure {f['number']} p{f['page']} "
              f"{f['width']:.0f}x{f['height']:.0f}  {f['caption'][:80]}")
    if not man:
        print("NO FIGURES FOUND", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
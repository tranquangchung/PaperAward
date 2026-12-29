#!/usr/bin/env python3
"""Crop Figure 2 (MNIST adversarial examples + verbatim caption) from the
obfuscated-gradients PDF, page 12, rendered at 2x."""
import sys
import pymupdf as fitz

pdf, out = sys.argv[1], sys.argv[2]
doc = fitz.open(pdf)
page = doc[11]  # page 12
clip = fitz.Rect(303, 64, 548, 200)
pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), clip=clip)
pix.save(out)
print("wrote", out, pix.width, "x", pix.height)
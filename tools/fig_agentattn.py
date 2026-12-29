#!/usr/bin/env python3
"""Crop key figures from the Agent Attention ECCV 2024 PDF into assets/figs/."""
import fitz, os

SRC = ".cache/agent-attention-eccv2024.pdf"
OUT = "assets/figs/agent-attention-eccv2024"
os.makedirs(OUT, exist_ok=True)

# (filename, page_index, clip Rect)
JOBS = [
    ("fig1_motivation.png",   1, fitz.Rect(100, 108, 512, 226)),
    ("fig2_diff.png",         2, fitz.Rect(100, 108, 512, 243)),
    ("fig3_module.png",       4, fitz.Rect(100, 108, 512, 220)),
    ("fig4_imagenet.png",     7, fitz.Rect(100, 255, 512, 353)),
    ("fig5_runtime.png",      8, fitz.Rect(100, 236, 512, 345)),
    ("fig6_sd.png",          10, fitz.Rect(100, 106, 512, 243)),
    ("fig10_attn_viz.png",   25, fitz.Rect(100, 356, 512, 456)),
]

d = fitz.open(SRC)
for name, pno, clip in JOBS:
    pix = d[pno].get_pixmap(matrix=fitz.Matrix(2.2, 2.2), clip=clip)
    path = os.path.join(OUT, name)
    pix.save(path)
    print(f"{name}: {pix.width}x{pix.height}  ({os.path.getsize(path)} bytes)")
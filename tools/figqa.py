#!/usr/bin/env python3
"""Geometry QA for figure_anim: for each focused step, measure the brightening
ratio (step render / original) for red/blue/green pixels inside vs outside the
focus box. ratio_inside ~1, ratio_outside <<1. Flags named-color pixels that
fall outside the box (would be dimmed despite being part of the element).
Usage: python3 tools/figqa.py <paper-id>"""
import json
import sys

import numpy as np
from PIL import Image

pid = sys.argv[1]
import glob, os
f = next(g for g in glob.glob(f"data/papers/*/{pid}.json"))
d = json.load(open(f, encoding="utf-8"))
fa = d["figure_anim"]
orig = np.array(Image.open(fa["figure"]).convert("RGB")).astype(float)
H, W = orig.shape[:2]
r, g, b = orig[..., 0], orig[..., 1], orig[..., 2]
masks = {
    "red": (r > g + 50) & (r > b + 50),
    "blue": (b > r + 50) & (b > g + 50),
    "green": (g > r + 40) & (g > b + 40),
}
for k, st in enumerate(fa["steps"], 1):
    sp = f".cache/figanim/{pid}/step{k}.png"
    if not os.path.exists(sp):
        print(f"step{k}: NO PREVIEW")
        continue
    step = np.array(Image.open(sp).convert("RGB")).astype(float)
    if step.shape[:2] != (H, W):
        print(f"step{k}: SIZE MISMATCH {step.shape[:2]} vs {(H, W)}")
        continue
    boxes = st["focus"]
    if not boxes:
        continue
    px = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in boxes:
        px[int(y0 * H):min(H, int(y1 * H) + 1), int(x0 * W):min(W, int(x1 * W) + 1)] = True
    line = f"step{k} boxes={boxes}"
    for name, m in masks.items():
        n = int(m.sum())
        if n == 0:
            continue
        ins = int((m & px).sum())
        out = n - ins
        if out == 0:
            line += f" | {name}: all {n} inside"
            continue
        roi_out = m & ~px
        ratio_out = step[roi_out].mean() / max(orig[roi_out].mean(), 1)
        line += f" | {name}: {ins}/{n} in, {out} out (dim ratio {ratio_out:.2f})"
    print(line)
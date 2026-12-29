#!/usr/bin/env python3
"""Crop a rectangular region from a PNG. Usage:
  python3 tools/crop_png.py <src.png> <x0> <y0> <x1> <y1> <out.png>
"""
import sys
from PIL import Image

def main():
    src, x0, y0, x1, y1, out = sys.argv[1:7]
    im = Image.open(src)
    im.crop((int(x0), int(y0), int(x1), int(y1))).save(out)
    print("saved", out)

if __name__ == "__main__":
    main()
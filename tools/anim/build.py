#!/usr/bin/env python3
"""Build assets/anim/<id>.js from shared head + per-paper scenes + shared tail.

Usage: python3 -I tools/anim/build.py <paper-id> <scenes.js> "<Title>" "<subtitle>"
Title/subtitle fill the big heading and subline in the mount block.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

def main():
    pid, scenes_path, title, sub = sys.argv[1:5]
    head = (ROOT / "tools/anim/head.js").read_text(encoding="utf-8")
    tail = (ROOT / "tools/anim/tail.js").read_text(encoding="utf-8")
    scenes = Path(scenes_path).read_text(encoding="utf-8")
    out_name = "assets/anim/%s.js" % pid
    head = head.replace("OUTNAME_HERE", out_name)
    out = head + scenes + tail.replace("SUBTITLE_HERE", sub).replace("TITLE_HERE", title)
    dst = ROOT / out_name
    dst.write_text(out, encoding="utf-8")
    print("wrote", dst, len(out.splitlines()), "lines")

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Assemble a paper animation from template + scenes file.

Usage: python3 -I tools/assemble_anim_paper.py <template.js> <scenes.js> <out.js> \
           "<paper id>" "<title line>" "<subtitle line>"

Replaces NAME_HERE / OUTNAME_HERE / TITLE_HERE / SUBTITLE_HERE in the template
and splices the scenes file in at the ==SCENES== marker. No "f-" prefix here
(out file is assets/anim/<paper-id>.js).
"""
import sys

def main():
    tpl_path, sc_path, out_path, name, title, sub = sys.argv[1:7]
    tpl = open(tpl_path, encoding="utf-8").read()
    scenes = open(sc_path, encoding="utf-8").read()
    head, tail = tpl.split("  /* ==SCENES== */")
    out = (head
           .replace("OUTNAME_HERE", name + ".js")
           .replace("NAME_HERE", name)
           + scenes
           + tail.replace("SUBTITLE_HERE", sub).replace("TITLE_HERE", title))
    open(out_path, "w", encoding="utf-8").write(out)
    print("wrote", out_path)

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Assemble assets/anim/<paper-id>.js from the shared engine + a scenes file.

Scenes file format (plain text):
    # TITLE: <big title>
    # SUBTITLE: <one-line subtitle>
    # ---SCENES---
    <raw javascript with step(...) calls>

Usage: python3 tools/build_anim.py <paper-id> <scenes-file>
"""
import sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ENGINE = ROOT / ".cache" / "anim_engine.js"

def main():
    pid, scenes_path = sys.argv[1], pathlib.Path(sys.argv[2])
    text = scenes_path.read_text(encoding="utf-8")
    title = subtitle = None
    lines = text.splitlines()
    body_start = None
    for i, ln in enumerate(lines):
        if ln.startswith("# TITLE:"):
            title = ln.split(":", 1)[1].strip()
        elif ln.startswith("# SUBTITLE:"):
            subtitle = ln.split(":", 1)[1].strip()
        elif ln.strip() == "# ---SCENES---":
            body_start = i + 1
            break
    if title is None or subtitle is None or body_start is None:
        sys.exit("scenes file must have # TITLE:, # SUBTITLE: and # ---SCENES--- markers")
    scenes = "\n".join(lines[body_start:]).rstrip() + "\n"
    out = ENGINE.read_text(encoding="utf-8")
    out = out.replace("/*__SCENES__*/", scenes.rstrip("\n"))
    out = out.replace("__TITLE_TEXT__", title)
    out = out.replace("__SUBTITLE_TEXT__", subtitle)
    out = out.replace("__PAPER_TITLE__", title)
    out = out.replace("__PAPER_ID__", pid)
    dest = ROOT / "assets" / "anim" / f"{pid}.js"
    dest.write_text(out, encoding="utf-8")
    print(f"wrote {dest} ({len(out.splitlines())} lines)")

if __name__ == "__main__":
    main()
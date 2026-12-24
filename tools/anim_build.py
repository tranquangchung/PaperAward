#!/usr/bin/env python3
"""Assemble assets/anim/<id>.js from the shared template + per-paper scenes.

Usage: python3 tools/anim_build.py <paper-id> [more ids...]

Scene file: .cache/scenes/<id>.js must start with
    // TITLE: <big title>
    // SUB:   <subtitle line>
followed by step(...) calls (same API as assets/anim/wav2vec2-neurips2020.js).
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / ".cache" / "anim-template.js"


def build(pid: str) -> None:
    tpl = TEMPLATE.read_text(encoding="utf-8")
    scenes_path = ROOT / ".cache" / "scenes" / f"{pid}.js"
    if not scenes_path.exists():
        raise SystemExit(f"missing scenes file: {scenes_path}")
    text = scenes_path.read_text(encoding="utf-8")

    title = sub = None
    lines = text.splitlines()
    body_start = 0
    for i, ln in enumerate(lines):
        s = ln.strip()
        if s.startswith("// TITLE:"):
            title = s.split(":", 1)[1].strip()
            body_start = i + 1
        elif s.startswith("// SUB:"):
            sub = s.split(":", 1)[1].strip()
            body_start = i + 1
        elif s:
            break
    if not title or not sub:
        raise SystemExit(f"{pid}: scene file needs // TITLE: and // SUB: headers")
    body = "\n".join(lines[body_start:]).strip("\n")

    out = tpl
    out = out.replace("NAME_HERE", pid)
    out = out.replace('"TITLE_HERE"', json.dumps(title))
    out = out.replace('"SUBTITLE_HERE"', json.dumps(sub))
    out = out.replace("/* ==SCENES== */", body)
    dst = ROOT / "assets" / "anim" / f"{pid}.js"
    dst.write_text(out, encoding="utf-8")
    n_steps = body.count("\n  step(") + body.count("step(")
    print(f"built {dst}  ({title!r}, ~{n_steps} steps)")


if __name__ == "__main__":
    for pid in sys.argv[1:]:
        build(pid)
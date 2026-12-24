#!/usr/bin/env python3
"""Exec the pseudocode block of each foundation JSON; print its output."""
import json, glob, sys, io, contextlib

import os
IDS = sorted(os.path.basename(p)[:-5] for p in glob.glob("data/foundations/*.json"))

fail = 0
for fid in IDS:
    path = f"data/foundations/{fid}.json"
    with open(path) as f:
        d = json.load(f)
    code = d["pseudocode"]["code"]
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(code, path, "exec"), {})
        print(f"OK  {fid}: {buf.getvalue().strip()!r}")
    except Exception as e:
        fail = 1
        print(f"BAD {fid}: {type(e).__name__}: {e}")
sys.exit(fail)
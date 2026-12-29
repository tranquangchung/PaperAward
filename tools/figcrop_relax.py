#!/usr/bin/env python3
"""Like tools/figcrop.py but accepts caption lines starting "Figure N" without
requiring a following colon/period (some papers put the number on its own line).

Usage: python3 tools/figcrop_relax.py <arxiv-id> [--recrop N --trim L,T,R,B]
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figcrop

figcrop.CAP_RE = re.compile(r"^\s*(Figure|Fig\.)\s*(\d+)", re.I)

if __name__ == "__main__":
    figcrop.main()
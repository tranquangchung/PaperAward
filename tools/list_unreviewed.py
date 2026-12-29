#!/usr/bin/env python3
"""List paper pages lacking a review log in data/reviews_claude/."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
papers_dir = ROOT / "data" / "papers"
reviews_dir = ROOT / "data" / "reviews_claude"

reviewed = {p.stem for p in reviews_dir.glob("*.json")}
unreviewed = []
for p in sorted(papers_dir.glob("*/*.json")):
    if p.stem not in reviewed:
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
        except Exception:
            continue
        if "tldr" not in d:  # skip non-page stubs
            continue
        unreviewed.append(f"{p.parent.name}/{p.stem}")

limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10
print(f"total unreviewed: {len(unreviewed)}")
for item in unreviewed[:limit]:
    print(item)
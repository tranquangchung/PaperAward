#!/usr/bin/env python3
"""List papers with paper_figures but no figure_anim, marking claim-dir state.

Usage: python3 tools/fig_scan.py [limit]
Prints one line per candidate, highest citation count first:
  <pid>\t<has_done_claim|held|open>\t<citations>\t<json_path>
"""
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLAIMS = ROOT / ".claims"

def main():
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 20
    try:
        cites = {k: (v or {}).get("count") or 0
                 for k, v in json.loads((ROOT / "data" / "citations.json").read_text()).items()}
    except Exception:
        cites = {}
    now = time.time()
    rows = []
    for path in sorted((ROOT / "data" / "papers").glob("*/*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        if not data.get("paper_figures") or data.get("figure_anim"):
            continue
        pid = data.get("id") or path.stem
        d = CLAIMS / f"figanim-{pid}"
        if d.is_dir():
            state = "done" if any(d.iterdir()) else "held"
        else:
            state = "open"
        age_ok = (now - path.stat().st_mtime) >= 3 * 3600
        cits = cites.get(pid, 0)
        rows.append((-cits, state if age_ok else "fresh", pid, path.relative_to(ROOT)))
    rows.sort(key=lambda r: r[0])
    for negc, state, pid, rel in rows[:limit]:
        print(f"{pid}\t{state}\t{-negc}\t{rel}")
    print(f"-- {len(rows)} candidates total --", file=sys.stderr)

if __name__ == "__main__":
    main()
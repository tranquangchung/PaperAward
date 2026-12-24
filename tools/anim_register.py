#!/usr/bin/env python3
"""Add/refresh the "animation" block in a paper JSON (surgical, keeps formatting).

Usage: python3 tools/anim_register.py <paper-id> "<caption>"
Finds the file under data/papers/*/ and inserts/replaces the one-line
"animation" key, leaving the rest of the file byte-identical.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(pid: str, caption: str) -> None:
    hits = list(ROOT.glob("data/papers/*/" + pid + ".json"))
    if not hits:
        raise SystemExit("paper not found: " + pid)
    p = hits[0]
    text = p.read_text(encoding="utf-8")
    entry = '  "animation": ' + json.dumps({"src": "assets/anim/" + pid + ".js", "caption": caption})
    lines = text.splitlines()

    def needs_comma(i):
        for j in range(i + 1, len(lines)):
            s = lines[j].strip()
            if s:
                return not s.startswith("}")
        return False

    idx = [i for i, ln in enumerate(lines) if ln.startswith('  "animation":')]
    if idx:
        i = idx[0]
        lines[i] = entry + ("," if needs_comma(i) else "")
    else:
        # insert before the final closing brace
        close = max(i for i, ln in enumerate(lines) if ln.strip() == "}")
        prev = max(i for i in range(close) if lines[i].strip())
        if not lines[prev].rstrip().endswith(","):
            lines[prev] = lines[prev].rstrip() + ","
        lines.insert(close, entry)
    text = "\n".join(lines) + "\n"
    json.loads(text)  # sanity
    p.write_text(text, encoding="utf-8")
    print("registered", pid, "->", p)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
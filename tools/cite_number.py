#!/usr/bin/env python3
"""Number bib keys the way splncs04/unsrt would: order of first \\cite in the
document (main.tex \\input order, comments stripped). Usage:
python3 -I tools/cite_number.py <src_dir> [key ...]"""
import re
import sys
from pathlib import Path

SRC = Path(sys.argv[1])
TARGETS = sys.argv[2:]


def strip_comments(text: str) -> str:
    out = []
    for line in text.splitlines():
        # remove unescaped % comments (\\% is an escaped percent)
        i, res = 0, []
        while i < len(line):
            if line[i] == '\\' and i + 1 < len(line):
                res.append(line[i:i + 2])
                i += 2
                continue
            if line[i] == '%':
                break
            res.append(line[i])
            i += 1
        out.append(''.join(res))
    return '\n'.join(out)


def inputs_of(main_text: str):
    """Flatten \input/\include order, depth-first."""
    order = []
    seen = set()

    def walk(path):
        if path in seen or not path.exists():
            return
        seen.add(path)
        text = strip_comments(path.read_text(errors='replace'))
        for m in re.finditer(r'\\(?:input|include)\{([^}]+)\}', text):
            name = m.group(1).strip()
            if not name.endswith('.tex'):
                name += '.tex'
            walk(path.parent / name)
        # emit this file's content in order at its first mention position:
        # simplest: append after its inputs would misorder; instead we record
        # positions later. Here: mark file, then a second pass sorts by byte offset.
        order.append((path, text))

    walk(main_text_path := SRC / 'main.tex')
    # Re-walk properly: collect (file, offset_of_cites) globally instead.
    return None


# Simpler robust approach: recursive walk collecting (offset_within_flattened, file)
chunks = []


def walk2(path):
    if path in {p for p, _ in chunks} or not path.exists():
        return
    text = strip_comments(path.read_text(errors='replace'))
    subs = []

    def sub_input(m):
        name = m.group(1).strip()
        if not name.endswith('.tex'):
            name += '.tex'
        subs.append((m.start(), SRC.parent, name))
        return m.group(0)

    # expand inputs into sub-chunks
    pieces = []
    last = 0
    newtext = []
    pos = 0
    for m in re.finditer(r'\\(?:input|include)\{([^}]+)\}', text):
        newtext.append(text[last:m.start()])
        name = m.group(1).strip()
        if not name.endswith('.tex'):
            name += '.tex'
        f = path.parent / name
        if f.exists():
            newtext.append(walk2_text(f))
        last = m.end()
    newtext.append(text[last:])
    return ''.join(newtext)


def walk2_text(path):
    text = strip_comments(path.read_text(errors='replace'))
    pieces = []
    last = 0
    for m in re.finditer(r'\\(?:input|include)\{([^}]+)\}', text):
        pieces.append(text[last:m.start()])
        name = m.group(1).strip()
        if not name.endswith('.tex'):
            name += '.tex'
        f = path.parent / name
        if f.exists():
            pieces.append(walk2_text(f))
            pieces.append('\n@@FILE:' + name + '\n')
        last = m.end()
    pieces.append(text[last:])
    return ''.join(pieces)


flat = walk2_text(SRC / 'main.tex')

first = {}
order = []
for m in re.finditer(r'\\cite[a-zA-Z]*\*?(?:\[[^\]]*\])*\{([^}]+)\}', flat):
    for key in m.group(1).split(','):
        key = key.strip()
        if key and key not in first:
            first[key] = len(order)
            order.append(key)

if TARGETS:
    for t in TARGETS:
        print(f"{t}: {'#[%d]' % (first[t] + 1) if t in first else 'NOT CITED'}")
else:
    for i, k in enumerate(order[:60], 1):
        print(f"{i:3d} {k}")
#!/usr/bin/env python3
"""Count uncommented figure/equation/table environments in LaTeX files, in compile order."""
import sys, re

def strip_comment(line):
    out, i = [], 0
    while i < len(line):
        if line[i] == '\\' and i + 1 < len(line):
            out.append(line[i:i + 2]); i += 2; continue
        if line[i] == '%':
            break
        out.append(line[i]); i += 1
    return ''.join(out)

fig = eq = tab = 0
for path in sys.argv[1:]:
    with open(path, encoding='utf-8', errors='replace') as f:
        for ln, raw in enumerate(f, 1):
            s = strip_comment(raw)
            if re.search(r'\\begin\{figure\*?\}', s):
                fig += 1
                print(f'FIG {fig}: {path}:{ln}')
            if re.search(r'\\includegraphics', s):
                m = re.search(r'\\includegraphics(?:\[[^\]]*\])?\{([^}]*)\}', s)
                print(f'   gfx {path}:{ln} {m.group(1) if m else s.strip()[:70]}')
            if re.search(r'\\caption', s):
                m = re.search(r'\\caption(?:\[[^\]]*\])?\{(.{0,80})', s)
                print(f'   cap {path}:{ln} {m.group(1) if m else s.strip()[:80]}')
            if re.search(r'\\begin\{(equation\*?|align\*?)\}', s):
                eq += 1
                print(f'EQ {eq}: {path}:{ln}')
            if re.search(r'\\begin\{table\*?\}', s):
                tab += 1
                print(f'TAB {tab}: {path}:{ln}')
print(f'TOTALS fig={fig} eq={eq} tab={tab}')
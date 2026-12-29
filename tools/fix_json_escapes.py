import sys

path = sys.argv[1]
with open(path, encoding='utf-8') as f:
    lines = f.readlines()

valid = set('"\\/bfnrtu')
fixed_lines = 0
fixed_spots = 0

for li, line in enumerate(lines):
    out = []
    i = 0
    changed = False
    while i < len(line):
        c = line[i]
        if c == '\\':
            nxt = line[i + 1] if i + 1 < len(line) else ''
            if nxt == '\\':
                # keep the pair, consume both
                out.append('\\\\')
                i += 2
                continue
            if nxt in valid:
                # e.g. \n \t \" — legal single escape, keep as is
                out.append(c + nxt)
                i += 2
                continue
            # lone backslash before LaTeX char: double it
            out.append('\\\\')
            fixed_spots += 1
            changed = True
            i += 1
        else:
            out.append(c)
            i += 1
    new_line = ''.join(out)
    if changed:
        fixed_lines += 1
        lines[li] = new_line

with open(path, 'w', encoding='utf-8') as f:
    f.writelines(lines)

print(f'lines fixed: {fixed_lines}, backslashes doubled: {fixed_spots}')

import json
try:
    with open(path, encoding='utf-8') as f:
        json.load(f)
    print('json.load: OK')
except Exception as e:
    print('json.load FAIL:', e)
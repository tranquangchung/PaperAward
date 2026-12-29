import json
import sys

p = sys.argv[1]
s = open(p).read()
key = '"animation"'
i = s.find(key)
if i == -1:
    print('no animation key')
    sys.exit(0)

# find opening brace of the value
j = s.find('{', i)
if j == -1 or s.find(':', i, j) == -1:
    raise SystemExit('unexpected structure after "animation"')

# brace-count scan (string-aware) to find matching close
depth = 0
k = j
instr = False
esc = False
while True:
    c = s[k]
    if instr:
        if esc:
            esc = False
        elif c == '\\':
            esc = True
        elif c == '"':
            instr = False
    else:
        if c == '"':
            instr = True
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                break
    k += 1
end = k + 1  # exclusive end of value

# prefer removing a preceding comma+space; else a following comma
pre = s.rfind(',', 0, i)
if pre != -1 and s[pre + 1:i].strip() == '':
    out = s[:pre] + s[end:]
else:
    m = end
    while m < len(s) and s[m] in ' \n\t':
        m += 1
    if m < len(s) and s[m] == ',':
        end = m + 1
    out = s[:i] + s[end:]

assert key not in out, 'animation still present'
json.loads(out)
open(p, 'w').write(out)
print('animation key removed, JSON valid')
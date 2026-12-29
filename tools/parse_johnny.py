import re, glob, sys, os

path = sys.argv[1] if len(sys.argv) > 1 else None
if not path:
    cands = glob.glob('.cache/johnny-persuasion*.txt') + glob.glob('.cache/2401*.txt')
    print('candidates:', cands)
    sys.exit(0)

txt = open(path, encoding='utf-8', errors='replace').read()
print('file:', path, 'len:', len(txt))

# 1) strategy count
for pat in [r'.{80}(?:thirteen|15 |13 |fifteen).{0,120}strateg.{40}',
            r'strateg.{0,60}(?:thirteen|fifteen|13|15).{0,40}']:
    for m in list(re.finditer(pat, txt, re.I | re.S))[:4]:
        s = ' '.join(m.group(0).split())
        print('STRAT>', s[:220])
        print('---')

# 2) C4 / million
for m in list(re.finditer(r'.{60}C4.{100}', txt))[:5]:
    print('C4>', ' '.join(m.group(0).split())[:200])
    print('---')
for m in list(re.finditer(r'.{50}million.{80}', txt, re.I))[:5]:
    print('MIL>', ' '.join(m.group(0).split())[:180])
    print('---')

# 3) figure captions
for m in re.finditer(r'(Figure|Fig\.?)\s*(\d+)\s*[:.]\s*([A-Z][^.]{10,180}(?:\.[^a-z]{0,5})?)', txt):
    cap = ' '.join(m.group(3).split())
    print(f'CAP {m.group(2)}|{cap[:150]}')

# 4) table captions
for m in re.finditer(r'Table\s*(\d+)\s*[:.]\s*([A-Z][^.]{10,160})', txt):
    print(f'TAB {m.group(1)}|{" ".join(m.group(2).split())[:140]}')
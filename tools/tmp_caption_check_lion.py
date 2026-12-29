import json, re, glob
tex = ''
for f in glob.glob('.cache/2210.06978-src/sections/**/*.tex', recursive=True):
    tex += open(f).read()
tex += open('.cache/2210.06978-src/ms.tex').read()
page = json.load(open('data/papers/ml/lion-neurips2022.json'))

def clean(s):
    s = re.sub(r'\\times', 'x', s)
    s = s.replace('$', '')
    s = re.sub(r'\\label\{[^}]*\}', '', s)
    s = re.sub(r'\\small|\\looseness[^ ]*|\\cmidrule[^}]*\}[^}]*\}', '', s)
    s = re.sub(r'\\[a-zA-Z]+', ' ', s)
    s = re.sub(r'[{}\\~]', '', s)
    return re.sub(r'\s+', ' ', s).strip()

ntex = clean(tex)
for f in page['paper_figures']:
    c = f.get('caption', '')
    fid = f.get('file', '?')
    if not c:
        print(fid, '| NO CAPTION')
        continue
    body = re.sub(r'^Fig\.\s*\d+\.\s*', '', clean(c))
    head, tail = body[:90], body[-90:]
    print(fid, '| HEAD', 'OK' if head in ntex else 'MISS', '| TAIL', 'OK' if tail in ntex else 'MISS')
    if head not in ntex:
        print('   HEAD:', head)
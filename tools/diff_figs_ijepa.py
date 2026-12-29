import json, re, html

src = open('/data/tranquangchung/workspace/My_App/PaperAward/.cache/ijepa_dl/page.html', encoding='utf-8', errors='replace').read()
caps = re.findall(r'<figcaption[^>]*>(.*?)</figcaption>', src, re.S)

def norm(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'[^A-Za-z0-9]', '', s)
    prev = None
    while prev != s:
        prev = s
        s = re.sub(r'(.+?)\1', r'\1', s)
    return s

caps = [norm(c) for c in caps]

d = json.load(open('/data/tranquangchung/workspace/My_App/PaperAward/data/papers/vision/ijepa-cvpr2023.json', encoding='utf-8'))
for f in d.get('paper_figures', []):
    label = f.get('label', '?')
    n = norm(f.get('caption', ''))
    hit = any(n in c for c in caps)
    print(f'{label}: contained={hit} len={len(n)}')
    if not hit:
        pref = [c for c in caps if c[:len(n)//3] == n[:len(n)//3] and len(c) > 10]
        for c in pref[:1]:
            # find first divergence
            i = 0
            while i < min(len(n), len(c)) and n[i] == c[i]:
                i += 1
            print('  div at', i)
            print('  JSON:', n[max(0,i-40):i+60])
            print('  HTML:', c[max(0,i-40):i+60])
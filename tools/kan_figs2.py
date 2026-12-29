import re, html
src = open('/tmp/kan.html', encoding='utf-8').read()
WANT = ['S0.F1', 'S2.F2', 'S2.F4', 'S4.F3', 'S6.F1']

def clean(cap_html):
    # replace math with its LaTeX alttext first, then strip remaining tags
    cap_html = re.sub(r'<math[^>]*alttext="([^"]*)"[^>]*>.*?</math>',
                      lambda m: html.unescape(m.group(1)), cap_html, flags=re.S)
    txt = re.sub(r'<[^>]+>', ' ', cap_html)
    return re.sub(r'\s+', ' ', html.unescape(txt)).strip()

for m in re.finditer(r'<figure[^>]*id="([^"]+)"[^>]*>(.*?)</figure>', src, re.S):
    fid, body = m.group(1), m.group(2)
    if fid not in WANT:
        continue
    imgs = re.findall(r'src="([^"]+\.(?:png|jpg|jpeg))"', body)
    cap = re.search(r'<figcaption[^>]*>(.*?)</figcaption>', body, re.S)
    print('==', fid, imgs)
    if cap:
        print('CAP:', clean(cap.group(1)))
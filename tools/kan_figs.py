import re, html
src = open('/tmp/kan.html', encoding='utf-8').read()
# figure blocks with id
for m in re.finditer(r'<figure[^>]*id="([^"]+)"[^>]*>(.*?)</figure>', src, re.S):
    fid, body = m.group(1), m.group(2)
    imgs = re.findall(r'src="([^"]+\.(?:png|jpg|jpeg))"', body)
    cap = re.search(r'<figcaption[^>]*>(.*?)</figcaption>', body, re.S)
    capt = ''
    if cap:
        capt = re.sub(r'<[^>]+>', ' ', cap.group(1))
        capt = html.unescape(re.sub(r'\s+', ' ', capt)).strip()
    print('==', fid, imgs)
    print('CAP:', capt[:400])
import re, sys

def h2t(path, out):
    h = open(path, encoding='utf-8', errors='ignore').read()
    # math: keep alt text (LaTeX) from <math alttext="...">
    h = re.sub(r'<math[^>]*alttext="([^"]*)"[^>]*>.*?</math>', lambda m: ' $' + m.group(1) + '$ ', h, flags=re.S)
    h = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', h, flags=re.S)
    h = re.sub(r'<br[^>]*>', '\n', h)
    h = re.sub(r'</(p|div|h1|h2|h3|h4|li|tr|figcaption|caption)>', '\n', h)
    h = re.sub(r'</(td|th)>', ' | ', h)
    h = re.sub(r'<[^>]+>', '', h)
    import html as H
    h = H.unescape(h)
    lines = [' '.join(l.split()) for l in h.split('\n')]
    txt = '\n'.join(l for l in lines if l)
    open(out, 'w').write(txt)
    print(out, len(txt), 'chars')

if __name__ == '__main__':
    h2t(sys.argv[1], sys.argv[2])
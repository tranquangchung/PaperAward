import pypdf, os

r = pypdf.PdfReader('.cache/dns2020.pdf')
out = '.cache/dns2020-imgs'
n = 0
for i, p in enumerate(r.pages):
    for j, img in enumerate(p.images):
        path = os.path.join(out, f'p{i}_img{j}_{img.name}')
        with open(path, 'wb') as f:
            f.write(img.data)
        n += 1
print('wrote', n, 'images')
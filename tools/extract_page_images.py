import sys
from pypdf import PdfReader

pdf_path, out_dir, page_no = sys.argv[1], sys.argv[2], int(sys.argv[3])
reader = PdfReader(pdf_path)
page = reader.pages[page_no - 1]
n = 0
for img in page.images:
    name = f"{out_dir}/page{page_no}_img{n}.{img.name.split('.')[-1] if '.' in img.name else 'bin'}"
    with open(name, "wb") as f:
        f.write(img.data)
    print(name, len(img.data))
    n += 1
print("total images:", n)
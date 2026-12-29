import sys
from pypdf import PdfReader

src = sys.argv[1]
reader = PdfReader(src)
for pno, page in enumerate(reader.pages):
    t = page.extract_text(extraction_mode="layout") or ""
    if "tends towards 1" in t or "(5)" in t and "exp" in t:
        lines = t.splitlines()
        for i, ln in enumerate(lines):
            if "exp" in ln or "tq)" in ln or "τ" in ln or "life span" in ln.lower() or "tends towards" in ln:
                lo = max(0, i - 3)
                hi = min(len(lines), i + 4)
                print(f"--- page {pno+1} line {i} ---")
                for j in range(lo, hi):
                    print(repr(lines[j]))
        print("=" * 40)
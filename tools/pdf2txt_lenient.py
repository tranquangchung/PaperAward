#!/usr/bin/env python3
"""Per-page lenient PDF text extraction: keeps text from pages that parse,
reports which pages failed. Usage: pdf2txt_lenient.py IN.pdf OUT.txt"""
import sys
import pypdf

def main():
    src, dst = sys.argv[1], sys.argv[2]
    reader = pypdf.PdfReader(src, strict=False)
    parts, failed = [], []
    for i, page in enumerate(reader.pages):
        try:
            parts.append(page.extract_text() or "")
        except Exception as exc:  # noqa: BLE001 - report and continue
            failed.append((i + 1, type(exc).__name__, str(exc)[:120]))
            parts.append("")
    with open(dst, "w", encoding="utf-8") as fh:
        fh.write("\n\n".join(parts))
    print(f"pages={len(reader.pages)} failed={len(failed)}")
    for num, kind, msg in failed:
        print(f"  page {num}: {kind}: {msg}")

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""Download the PDF of every paper that has none in .cache (see corpus/manifest.json).
Source: arxiv_id -> https://arxiv.org/pdf/<id>, else the paper's pdf_url. Saves .cache/pdfs/<paper-id>.pdf.
Polite: one request at a time, 4 s apart. Resumable. Checks the file is a real PDF (pymupdf opens it)."""
import json, os, subprocess, sys, time
import fitz
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
m = json.load(open('corpus/manifest.json'))['papers']
os.makedirs('.cache/pdfs', exist_ok=True)
todo = [(k, v) for k, v in m.items() if not v['pdf']]
ok = fail = 0
for k, v in todo:
    out = f'.cache/pdfs/{k}.pdf'
    if os.path.exists(out): continue
    try: d = json.load(open(v['json']))
    except Exception: continue
    ax = (d.get('arxiv_id') or '').strip()
    url = f'https://arxiv.org/pdf/{ax}' if ax else (d.get('pdf_url') or '')
    if not url.startswith('http'): fail += 1; print('NO-URL', k, flush=True); continue
    tmp = out + '.part'
    r = subprocess.run(['curl', '-sL', '--max-time', '300', '-A', 'Mozilla/5.0 (paper-archive)', '-o', tmp, url])
    try:
        assert r.returncode == 0 and fitz.open(tmp).page_count > 0
        os.replace(tmp, out); ok += 1; print('OK', k, flush=True)
    except Exception:
        if os.path.exists(tmp): os.remove(tmp)
        fail += 1; print('FAIL', k, url, flush=True)
    time.sleep(4)
print(f'done: {ok} downloaded, {fail} failed, {len(todo)} were missing')

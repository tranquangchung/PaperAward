#!/usr/bin/env python3
"""Map every downloaded PDF / extracted text in .cache to a paper id -> corpus/manifest.json.
Matching: arXiv id in the path, paper id in the path, then title on the PDF's first page."""
import json, glob, os, re, sys
import fitz
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
norm = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
papers = {}
for f in glob.glob('data/papers/*/*.json'):
    try: d = json.load(open(f))
    except Exception: continue
    ax = re.sub(r'v\d+$', '', (d.get('arxiv_id') or '').strip())
    papers[d['id']] = dict(title=d.get('title'), year=d.get('year'), conference=d.get('conference'),
                           domain=d.get('domain'), arxiv_id=ax, json=f, pdf=[], text=[])
by_ax = {v['arxiv_id']: k for k, v in papers.items() if v['arxiv_id']}
by_title = {norm(v['title'])[:60]: k for k, v in papers.items() if len(norm(v['title'])) >= 15}
files = [p for p in glob.glob('.cache/**/*', recursive=True) if p.endswith(('.pdf', '.txt')) and os.path.isfile(p)]
unmatched = []
for p in files:
    kind = 'pdf' if p.endswith('.pdf') else 'text'
    pid = None
    m = re.search(r'(\d{4}\.\d{4,5})', p)
    if m and m.group(1) in by_ax: pid = by_ax[m.group(1)]
    if not pid:
        for k in papers:
            if k in p: pid = k; break
    if not pid:
        try:
            head = fitz.open(p)[0].get_text()[:600] if kind == 'pdf' else open(p, errors='ignore').read(600)
            h = norm(head)
            for t, k in by_title.items():
                if t[:40] in h: pid = k; break
        except Exception: pass
    if pid: papers[pid][kind].append(p)
    else: unmatched.append(p)
os.makedirs('corpus', exist_ok=True)
json.dump(dict(papers=papers, unmatched=unmatched), open('corpus/manifest.json', 'w'), indent=1, ensure_ascii=False)
print(f"{len(papers)} papers; {sum(bool(v['pdf']) for v in papers.values())} with pdf; "
      f"{sum(bool(v['text']) for v in papers.values())} with text; {len(unmatched)} unmatched files")

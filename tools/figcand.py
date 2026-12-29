import json, glob, os, time
cits = json.load(open('data/citations.json'))
def ccount(pid):
    v = cits.get(pid, 0) or 0
    if isinstance(v, dict):
        for k in ('citationCount', 'citations', 'count'):
            if k in v:
                return v[k] or 0
        return 0
    return v
now = time.time()
rows = []
bad = []
for f in glob.glob('data/papers/*/*.json'):
    pid = os.path.basename(f)[:-5]
    try:
        d = json.load(open(f))
    except Exception:
        bad.append(f)
        continue
    if 'figure_anim' in d or not d.get('paper_figures'):
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    if os.path.isdir('.claims/figanim-' + pid):
        continue
    rows.append((-ccount(pid), pid, f))
rows.sort()
for r in rows[:10]:
    print(r[0], r[1], r[2])
print('BROKEN:', bad)
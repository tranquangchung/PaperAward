#!/usr/bin/env python3
"""Consistency check of the PaperAward file database (see DATA.md).
Exit 1 if any ERROR. Usage: python3 tools/check_data.py [--quiet]"""
import glob, json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
os.chdir(ROOT)
errs, warns = [], []
ids = {}
used_anim, used_figs = set(), set()


def load(f):
    try:
        return json.load(open(f, encoding='utf-8'))
    except Exception as e:
        errs.append(f'{f}: JSON does not parse ({e})')
        return None


papers = sorted(glob.glob('data/papers/*/*.json'))
founds = sorted(glob.glob('data/foundations/*.json'))
for f in papers + founds:
    d = load(f)
    if not isinstance(d, dict):
        continue
    stem = os.path.splitext(os.path.basename(f))[0]
    pid = d.get('id', stem)
    if pid != stem:
        errs.append(f'{f}: id "{pid}" != file name')
    if f.startswith('data/papers/'):
        dom = f.split('/')[2]
        if d.get('domain') and d['domain'] != dom:
            errs.append(f'{f}: domain "{d.get("domain")}" but stored under {dom}/')
        if pid in ids:
            errs.append(f'{f}: duplicate id (also {ids[pid]})')
        ids[pid] = f
    a = (d.get('animation') or {}).get('src') if isinstance(d.get('animation'), dict) else None
    if a:
        used_anim.add(os.path.normpath(a))
        if not os.path.exists(a):
            errs.append(f'{f}: animation file missing: {a}')
    for fig in d.get('paper_figures') or []:
        p = fig.get('file') if isinstance(fig, dict) else None
        if not p:
            errs.append(f'{f}: paper_figures entry without file')
            continue
        used_figs.add(os.path.normpath(p))
        if not os.path.exists(p):
            errs.append(f'{f}: figure file missing: {p}')
        if isinstance(fig, dict) and not (fig.get('caption') or '').strip():
            warns.append(f'{f}: {p} has no original caption')

for a in glob.glob('assets/anim/*.js'):
    if os.path.normpath(a) not in used_anim:
        warns.append(f'orphan animation (no JSON references it): {a}')
for p in glob.glob('assets/figs/*/*'):
    if os.path.normpath(p) not in used_figs:
        warns.append(f'orphan figure file: {p}')

# schema validation (tools/validate.py) on everything
r = subprocess.run([sys.executable, 'tools/validate.py'] + papers + founds,
                   capture_output=True, text=True)
for line in (r.stdout + r.stderr).splitlines():
    if line.endswith('error(s):') or ' error(s):' in line:
        errs.append('validate: ' + line.strip())

quiet = '--quiet' in sys.argv
for w in ([] if quiet else warns):
    print('WARN ', w)
for e in errs:
    print('ERROR', e)
print(f'check_data: {len(papers)} papers, {len(founds)} foundations, '
      f'{len(used_anim)} animations, {len(used_figs)} figures referenced — '
      f'{len(errs)} error(s), {len(warns)} warning(s)')
sys.exit(1 if errs else 0)

#!/usr/bin/env python3
"""Batch-check parked-fix paper files: claim status + --check verdict."""
import subprocess, json, glob, os

FILES = [
    'data/papers/vision/pixart-sigma-eccv2024.json',
    'data/papers/ml/tabddpm-icml2023.json',
    'data/papers/nlp/tinystories-arxiv2023.json',
    'data/papers/nlp/dissect-cwe-2018.json',
    'data/papers/ml/lejeapa-arxiv2025.json',
    'data/papers/ml/gdss-icml2022.json',
    'data/papers/ml/vl-rethinker-neurips2025.json',
    'data/papers/ml/uma-neurips2025.json',
    'data/papers/nlp/gkp-acl2022.json',
    'data/papers/ml/webthinker-neurips2025.json',
    'data/papers/nlp/sfc-dpmi-emnlp2021.json',
    'data/papers/vision/sana-arxiv2024.json',
    'data/papers/vision/dalleval-iccv2023.json',
    'data/papers/ml/restem-tmlr2024.json',
    'data/papers/vision/pointclip-v2-iccv2023.json',
    'data/papers/nlp/time-aware-lm-tacl2022.json',
    'data/papers/nlp/hnl3375.json',
]

for pat in FILES:
    hits = sorted(glob.glob(pat))
    if not hits:
        print(f'NOFILE {pat}')
        continue
    f = hits[0]
    r = subprocess.run(['python3', 'tools/claude_review_next.py', '--check', f],
                       capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip().splitlines()
    verdict = out[-1] if out else 'NO-OUTPUT'
    # claim status: find review-<slug> dir
    slug = os.path.basename(f).replace('.json', '')
    cd = f'.claims/review-{slug}'
    st = 'noclaim'
    if os.path.isdir(cd):
        sp = os.path.join(cd, 'status')
        st = open(sp).read().strip() if os.path.exists(sp) else 'OPEN'
    print(f'{slug}: check={verdict} claim={st}')
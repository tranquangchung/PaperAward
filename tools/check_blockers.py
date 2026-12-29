#!/usr/bin/env python3
"""For pending-fix papers: show audit-claim status + paper JSON mtime."""
import json, os, sys, time

PAPERS = {
    "yolact-iccv2019": "data/papers/vision/yolact-iccv2019.json",
    "tabddpm-icml2023": "data/papers/ml/tabddpm-icml2023.json",
    "tinystories-arxiv2023": "data/papers/nlp/tinystories-arxiv2023.json",
    "nlgeval": None,
    "dissect-cwe-2018": None,
    "deterministic-nat-emnlp2018": None,
    "gslrm": None,
    "uniter-eccv2020": None,
    "neural-voice-puppetry-eccv2020": None,
    "uma-neurips2025": None,
    "pixart-sigma-eccv2024": None,
    "gkp-acl2022": None,
    "restem-tmlr2024": None,
    "time-aware-lm-tacl2022": None,
}

def find_json(pid):
    for dom in ("nlp", "vision", "speech", "ml", "foundations"):
        p = f"data/papers/{dom}/{pid}.json"
        if os.path.exists(p):
            return p
    return None

for pid in PAPERS:
    claim = f".claims/audit-{pid}"
    exists = os.path.isdir(claim)
    status = None
    if exists:
        sp = os.path.join(claim, "status")
        if os.path.isfile(sp):
            status = open(sp).read().strip()[:60]
    # paper json mtime
    jp = PAPERS.get(pid) or find_json(pid)
    jm = time.ctime(os.path.getmtime(jp)) if jp and os.path.exists(jp) else "NO-JSON"
    print(f"{pid}: claim={'Y' if exists else 'N'} status={status!r} json_mtime={jm}")
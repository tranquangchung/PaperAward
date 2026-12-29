#!/usr/bin/env python3
"""Backlog triage: show claim-dir state + audit existence for memory-listed pending items."""
import os, glob, datetime

ITEMS = [
    ("yolact", "yolact-iccv2019"),
    ("tabddpm", "tabddpm-icml2023"),
    ("tinystories", "tinystories-arxiv2023"),
    ("nlgeval", None),
    ("dissectcwe", None),
    ("lejeapa", "lejeapa-arxiv2025"),
    ("gdss", "gdss-icml2022"),
    ("det-nat", "deterministic-nat-emnlp2018"),
    ("gslrm", None),
    ("swesmith", "swesmith-neurips2025"),
    ("nvp", "neural-voice-puppetry-eccv2020"),
    ("uma", "uma-neurips2025"),
    ("vlr", "vl-rethinker-neurips2025"),
    ("gkp", "gkp-acl2022"),
    ("webthinker", "webthinker-neurips2025"),
    ("sfc", "sfc-dpmi-emnlp2021"),
    ("restem", "restem-tmlr2024"),
    ("pointclipv2", "pointclip-v2-iccv2023"),
    ("timeawarelm", None),
    ("hnl3375", None),
    ("hvi2927", None),
    ("noisylabels", None),
    ("zc-net", None),
    ("uniter", "uniter-eccv2020"),
]

def dir_state(d):
    if not os.path.isdir(d):
        return "NO-DIR"
    try:
        entries = os.listdir(d)
    except OSError:
        return "ERR"
    if not entries:
        return "EMPTY(peers?)"
    if "status" in entries:
        with open(os.path.join(d, "status")) as f:
            s = f.read().strip()[:80]
        return "STATUS: " + s
    return "FILES:" + ",".join(entries)[:60]

for tag, pid in ITEMS:
    if pid:
        rev = ".claims/review-" + pid
        aud = ".claims/audit-" + pid
    else:
        # fuzzy search
        hits = [d for d in glob.glob(".claims/*" + tag[:6] + "*")]
        rev = ",".join(hits) if hits else "NONE"
        aud = ""
    audit_files = sorted(glob.glob("data/audits/*" + (pid or tag)[:8] + "*.json"))
    af = [os.path.basename(x) for x in audit_files] or ["none"]
    print(f"{tag}: rev[{rev}] -> {dir_state(rev) if pid else '?'} | audit-file: {','.join(af)}")
    if pid:
        print(f"    audit-claim -> {dir_state(aud)}")
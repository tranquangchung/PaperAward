#!/usr/bin/env python3
"""Round-2 fixes for data/papers/speech/seamless-arxiv2023.json.

Fixes:
1. results_tables[0]: T2TT rows labelled "Fleurs" but source Table (line ~1084)
   calls the benchmark "Flores" (ASR rows are the Fleurs ones). Relabel to Flores.
2. self_check[0].a: units are NOT "produced by a strong TTS stack" -- they are
   XLS-R speech representations (paper lines 1588/1602/1716). Correct wording.
3. self_check[2].a: page claimed phrase-level cues (speaking rate, pauses) are
   "not preserved" -- the paper says the opposite (lines 1556-1557: Prosody
   UnitY2 transfers phrase-level prosody such as speech rate or pauses; PRETSSEL
   transfers utterance-level expressivity). Rewrite to match the paper.
"""
import json

PATH = "data/papers/speech/seamless-arxiv2023.json"

FIXES = [
    # 1. Flores vs Fleurs for T2TT rows
    (
        '"Fleurs T2TT X-eng"',
        '"Flores T2TT X-eng"',
    ),
    (
        '"Fleurs T2TT eng-X"',
        '"Flores T2TT eng-X"',
    ),
    # 2. Units come from XLS-R representations, not a TTS stack
    (
        "Units are language-portable discrete acoustic tokens produced by a strong TTS stack, so translation quality and voice synthesis stay decoupled and the acoustic model can be conditioned on expressivity.",
        "Units are language-portable discrete tokens extracted from pretrained XLS-R speech representations, so translation quality and voice synthesis stay decoupled and the acoustic model can be conditioned on expressivity.",
    ),
    # 3. Prosody roles were reversed; paper says both levels ARE preserved
    (
        "Sentence-level style, emotion and voice similarity are preserved via the expressivity embedding; phrase-level cues such as speaking rate and pauses are not preserved in the combined Seamless system.",
        "Both levels are preserved: PRETSSEL's expressivity embedding carries utterance-level style, emotion and voice similarity, while Prosody UnitY2 transfers phrase-level prosody such as speaking rate and pauses via prosody-aligned units.",
    ),
]

with open(PATH, encoding="utf-8") as f:
    raw = f.read()

for old, new in FIXES:
    n = raw.count(old)
    assert n == 1, f"expected 1 occurrence, got {n}: {old[:60]!r}"
    raw = raw.replace(old, new)

json.loads(raw)  # sanity: still valid JSON

with open(PATH, "w", encoding="utf-8") as f:
    f.write(raw)

print("OK: 4 fixes applied to", PATH)
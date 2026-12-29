#!/usr/bin/env python3
"""Split aya's single results_table into results_tables (one per key experiment).
Numbers from the vetted 'experiments' prose (Tables 5, 6, 7)."""
import json

PATH = "data/papers/nlp/aya-acl2024.json"

TABLES = [
    {
        "caption": "Held-out discriminative tasks (XCOPA/XNLI/XStoryCloze/XWinograd, average accuracy %): the template-heavy Aya variant beats mT0x by +14.8% relative at identical 101-language coverage - the mT0 gap is a data-composition artifact, not capacity.",
        "columns": ["Model (#languages)", "Avg acc %"],
        "rows": [
            ["Aya template-heavy (101)", "75.1"],
            ["mT0 (46)", "72.9"],
            ["Aya translation-heavy (101)", "73.9"],
            ["mT0x (101)", "65.8"],
            ["BLOOMZ 176B (176B params)", "65.5"],
            ["Bactrian-X", "47.3"],
        ],
        "source": "Table 5 of the paper",
    },
    {
        "caption": "Multilingual MMLU (31 languages, average accuracy %): Aya beats the RLHF-tuned per-language Okapi by 25.1% relative while using only 5-shot.",
        "columns": ["Model", "MMLU avg acc %"],
        "rows": [
            ["Aya (101 languages)", "37.3"],
            ["mT0 (46 languages)", "31.5"],
            ["mT0x (101 languages)", "30.8"],
            ["Okapi, per-language RLHF", "28.8"],
        ],
        "source": "Table 6 of the paper",
    },
    {
        "caption": "Generative tasks vs mT0x (the only baseline not contaminated by these eval splits): Aya's translation-heavy variant wins FLORES, the template-heavy variant wins XLSum and Tydi-QA GoldP.",
        "columns": ["Task (metric)", "mT0x", "Aya"],
        "rows": [
            ["FLORES-200 X->En (spBLEU)", "20.2", "29.1"],
            ["FLORES-200 En->X (spBLEU)", "14.5", "19.0"],
            ["XLSum (ROUGE-Lsum)", "21.4", "23.2"],
            ["Tydi-QA GoldP (F1)", "76.1", "78.8"],
        ],
        "source": "Table 7 of the paper",
    },
]

with open(PATH) as f:
    d = json.load(f)
assert d.get("results_table"), "results_table already replaced - race with another worker?"

d["results_tables"] = TABLES
del d["results_table"]

with open(PATH, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"{PATH}: results_tables x{len(TABLES)}")
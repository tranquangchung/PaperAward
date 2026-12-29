#!/usr/bin/env python3
"""Split bpe's single results_table into results_tables (one per key experiment).
Table numbers from the vetted 'experiments' prose (Tables 1, 2, 3)."""
import json

PATH = "data/papers/nlp/bpe-acl2016.json"

TABLES = [
    {
        "caption": "Vocabulary statistics on the ~100M-token German training data (measured on newstest2013): classical segmentations only moderately shrink the vocabulary and leave unknown words; BPE removes unknowns at a fraction of the character-level sequence blow-up.",
        "columns": ["Unit", "Types (train)", "Unknown on test", "Tokens (train)"],
        "rows": [
            ["Words (none)", "1,750,000", "1079", "-"],
            ["Characters", "3,000", "0", "550M"],
            ["Character bigrams", "20,000", "34", "-"],
            ["Character trigrams", "120,000", "59", "-"],
            ["Compound splitting", "1,100,000", "643", "-"],
            ["Morfessor", "544,000", "237", "-"],
            ["Hyphenation", "404,000", "230", "-"],
            ["BPE (59,500 merges)", "63,000", "0", "112M"],
            ["Joint BPE (89,500 merges)", "82,000", "32", "111M"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "English->German, newstest2015 (single / ensemble of 8; unigram F1 for all / rare / OOV words): subword ensembles beat the back-off dictionary by 0.3-1.3 BLEU, and rare-word F1 rises from 36.8 (WDict) to 41.8 (joint BPE).",
        "columns": ["System", "BLEU (single / ens-8)", "chrF3 (single / ens-8)", "F1 all", "F1 rare", "F1 OOV"],
        "rows": [
            ["Syntax-based SMT", "24.4", "55.3", "59.1", "46.0", "37.7"],
            ["WUnk (300k / 500k vocab)", "20.6 / 22.8", "47.2 / 48.9", "56.7", "20.4", "0.0"],
            ["WDict (back-off)", "22.0 / 24.2", "50.5 / 52.4", "58.1", "36.8", "36.8"],
            ["C2-50k (char bigrams)", "22.8 / 25.3", "51.9 / 53.5", "58.4", "40.5", "30.9"],
            ["BPE-60k", "21.5 / 24.5", "52.0 / 53.9", "58.4", "40.9", "29.3"],
            ["BPE-J90k (joint)", "22.8 / 24.7", "51.7 / 54.1", "58.5", "41.8", "33.6"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "English->Russian, newstest2015: joint BPE beats the back-off dictionary by 1.3 BLEU and 2.0 chrF3; rare-word F1 improves 26.5 -> 29.7 and OOV F1 6.6 -> 18.3.",
        "columns": ["System", "BLEU (single / ens-8)", "chrF3 (single / ens-8)", "F1 all", "F1 rare", "F1 OOV"],
        "rows": [
            ["Phrase-based SMT", "24.3", "53.8", "56.0", "31.3", "16.5"],
            ["WUnk", "18.8 / 22.4", "46.5 / 49.9", "54.2", "25.2", "0.0"],
            ["WDict (back-off)", "19.1 / 22.8", "47.5 / 51.0", "54.8", "26.5", "6.6"],
            ["C2-50k (char bigrams)", "20.9 / 24.1", "49.0 / 51.6", "55.2", "27.8", "17.4"],
            ["BPE-60k", "20.5 / 23.6", "49.8 / 52.7", "55.3", "29.7", "15.6"],
            ["BPE-J90k (joint)", "20.4 / 24.1", "49.7 / 53.0", "55.8", "29.7", "18.3"],
        ],
        "source": "Table 3 of the paper",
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
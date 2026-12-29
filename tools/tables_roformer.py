#!/usr/bin/env python3
"""Split roformer's single results_table into results_tables (one per key experiment).
Numbers from the vetted 'experiments' prose."""
import json

PATH = "data/papers/nlp/roformer-arxiv2021.json"

TABLES = [
    {
        "caption": "WMT 2014 English-to-German translation (fairseq, 4.5M pairs, 37k joint BPE): swapping the position encoding to RoPE improves BLEU over the Transformer baseline.",
        "columns": ["Model", "BLEU"],
        "rows": [
            ["Transformer (baseline)", "27.3"],
            ["RoFormer (Transformer + RoPE)", "27.5"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "GLUE fine-tuning after BERT-style pre-training (F1 for MRPC/QQP, Spearman for STS-B, accuracy elsewhere): RoFormer wins 3 of 6 tasks - two of them by large margins.",
        "columns": ["Task", "BERT", "RoFormer"],
        "rows": [
            ["QQP", "71.2", "86.4"],
            ["MRPC", "88.9", "89.5"],
            ["STS-B", "85.8", "87.0"],
            ["SST-2", "93.5", "90.7"],
            ["QNLI", "90.5", "88.0"],
            ["MNLI (m/mm)", "84.6/83.4", "80.2/79.8"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "CAIL2019-SCM Chinese long-document classification (8,964 Supreme People's Court case triplets, 6:2:2 split): at a 1024-token cutoff RoPE lets WoBERT beat the 512-token baseline by 1.5 absolute points - the long-text argument.",
        "columns": ["Model (cutoff)", "Test acc %"],
        "rows": [
            ["BERT-512", "67.77"],
            ["WoBERT-512 (absolute pos.)", "68.10"],
            ["RoFormer-512 (RoPE)", "68.29"],
            ["RoFormer-1024 (RoPE)", "69.79"],
        ],
        "source": "Section 4.4 of the paper",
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
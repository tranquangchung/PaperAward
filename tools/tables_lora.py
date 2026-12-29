#!/usr/bin/env python3
"""Split lora's single results_table into results_tables (one per key experiment).
Table numbers verified against the arXiv HTML (Tables 2-6)."""
import json

PATH = "data/papers/nlp/lora-iclr2022.json"

TABLES = [
    {
        "caption": "GLUE dev-set averages: LoRA matches or beats full fine-tuning with 2-4 orders of magnitude fewer trainable parameters, on RoBERTa base/large and DeBERTa XXL.",
        "columns": ["Model", "Method", "Trainable", "GLUE avg"],
        "rows": [
            ["RoBERTa base", "Full fine-tuning", "125.0M", "86.4"],
            ["RoBERTa base", "LoRA", "0.3M", "87.2"],
            ["RoBERTa large", "Full fine-tuning", "355.0M", "88.9"],
            ["RoBERTa large", "AdapterP (reconfigured)", "3.0M", "88.4"],
            ["RoBERTa large", "AdapterH (reconfigured)", "6.0M", "87.8"],
            ["RoBERTa large", "LoRA", "0.8M", "89.0"],
            ["DeBERTa XXL", "Full fine-tuning", "1500.0M", "91.1"],
            ["DeBERTa XXL", "LoRA", "4.7M", "91.3"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "E2E NLG Challenge on GPT-2 medium/large: LoRA beats full fine-tuning and adapter/prefix baselines on 1000x fewer trainable parameters (setup follows Li & Liang 2021).",
        "columns": ["Model (trainable)", "BLEU", "NIST", "METEOR", "ROUGE-L", "CIDEr"],
        "rows": [
            ["GPT-2 med, LoRA (0.35M)", "70.4", "8.85", "46.8", "71.8", "2.53"],
            ["GPT-2 med, full FT (354.92M)", "68.2", "8.62", "46.2", "71.0", "2.47"],
            ["GPT-2 med, AdapterL (11.09M)", "68.9", "-", "-", "-", "-"],
            ["GPT-2 med, prefix-layer (0.35M)", "69.7", "-", "-", "-", "-"],
            ["GPT-2 lg, LoRA (0.77M)", "70.4", "-", "-", "-", "-"],
            ["GPT-2 lg, full FT (774.03M)", "68.5", "-", "-", "-", "-"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "GPT-3 175B stress test (WikiSQL logical-form acc / MNLI-m acc / SAMSum R1-R2-RL): 4.7M-parameter LoRA matches full fine-tuning's 175,255.8M on all three tasks; every other parameter-efficient method underperforms.",
        "columns": ["Method", "Trainable", "WikiSQL", "MNLI-m", "SAMSum R1/R2/RL"],
        "rows": [
            ["Full fine-tuning", "175,255.8M", "73.8", "89.5", "52.0/28.0/44.5"],
            ["BitFit", "14.2M", "71.3", "91.0", "51.3/27.4/43.5"],
            ["Prefix-embedding", "3.2M", "63.1", "88.6", "48.3/24.2/40.5"],
            ["Prefix-layer", "20.2M", "70.1", "89.5", "50.8/27.3/43.5"],
            ["AdapterH", "7.1M", "71.9", "89.8", "53.0/28.9/44.8"],
            ["AdapterH", "40.1M", "73.2", "91.5", "53.2/29.0/45.1"],
            ["LoRA r=4 (Wq,Wv)", "4.7M", "73.4", "91.7", "53.8/29.8/45.9"],
            ["LoRA, larger rank", "37.7M", "74.0", "91.6", "53.4/29.2/45.1"],
        ],
        "source": "Table 4 of the paper",
    },
    {
        "caption": "Which weight matrices to adapt under an 18M budget (r=8 for one matrix, r=4 for two, all 96 layers, GPT-3): splitting the budget across Wq and Wv beats spending it all on Wq or Wk.",
        "columns": ["Matrices adapted", "rank r", "WikiSQL", "MultiNLI"],
        "rows": [
            ["Wq only", "8", "70.4", "91.0"],
            ["Wk only", "8", "70.0", "90.8"],
            ["Wq + Wv", "4", "73.7", "91.3"],
            ["Wq, Wk, Wv, Wo", "2", "73.7", "91.7"],
        ],
        "source": "Table 5 of the paper",
    },
    {
        "caption": "Rank sweep (GPT-3, {Wq,Wv} at 4.7M budget): a rank as small as 1 already suffices when adapting both matrices; Wq alone needs a much larger r.",
        "columns": ["Matrices", "rank r", "WikiSQL", "MultiNLI"],
        "rows": [
            ["{Wq, Wv}", "1", "73.4", "91.3"],
            ["Wq only", "1", "68.8", "-"],
            ["Wq only", "4", "70.5", "-"],
        ],
        "source": "Table 6 of the paper",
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
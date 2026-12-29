#!/usr/bin/env python3
"""Split data2vec's single results_table into results_tables (one per key experiment).
Table numbers verified against the arXiv HTML (Tables 1-5, 8)."""
import json

PATH = "data/papers/speech/data2vec-icml2022.json"

TABLES = [
    {
        "caption": "Speech: Librispeech test-other WER (4-gram LM) under Libri-light low-resource fine-tuning. data2vec cuts the 10-minute WER by 20% relative - and needs no discrete units, unlike its competitors.",
        "columns": ["Model", "Size", "Pretrain", "10m", "1h", "10h", "100h", "960h"],
        "rows": [
            ["wav2vec 2.0", "Base", "LS-960", "15.6", "11.3", "9.5", "8.0", "6.1"],
            ["HuBERT", "Base", "LS-960", "15.3", "11.3", "9.4", "8.1", "-"],
            ["WavLM", "Base", "LS-960", "-", "10.8", "9.2", "7.7", "-"],
            ["data2vec", "Base", "LS-960", "12.3", "9.1", "8.1", "6.8", "5.5"],
            ["wav2vec 2.0", "Large", "LL-60K", "10.3", "7.1", "5.8", "4.6", "3.6"],
            ["HuBERT", "Large", "LL-60K", "10.1", "6.8", "5.5", "4.5", "3.7"],
            ["data2vec", "Large", "LL-60K", "8.4", "6.3", "5.3", "4.6", "3.7"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Vision: ImageNet-1K top-1 validation accuracy. data2vec sets new single-model state of the art at both ViT-B (84.2) and ViT-L (86.6); BEiT and PeCo use multiple models.",
        "columns": ["Model", "ViT-B", "ViT-L"],
        "rows": [
            ["BEiT (multiple models)", "83.2", "85.2"],
            ["PeCo (multiple models)", "84.5", "86.5"],
            ["MoCo v3", "83.2", "84.1"],
            ["DINO", "82.8", "-"],
            ["MAE", "83.6", "85.9"],
            ["SimMIM", "83.8", "-"],
            ["iBOT", "83.8", "-"],
            ["MaskFeat", "84.0", "85.7"],
            ["data2vec", "84.2", "86.6"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "Audio event classification: AudioSet-20K eval mAP, pre-trained on AudioSet only - data2vec leads by 2.2 mAP points over MaskSpec.",
        "columns": ["Model", "Pretrain data", "mAP"],
        "rows": [
            ["SSAST", "AS + LS", "31.0"],
            ["MaskSpec", "AS", "32.3"],
            ["MAE-AST", "AS + LS", "30.6"],
            ["data2vec", "AS", "34.5"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "NLP: GLUE dev results (Books+Wiki, BERT-style setup). data2vec is, to the authors' knowledge, the first successful pre-trained NLP model with no discrete units as targets; largest single-task gain is CoLA (62.2 vs 56.8).",
        "columns": ["Model", "MNLI m/mm", "QNLI", "RTE", "MRPC", "QQP", "STS-B", "CoLA", "SST", "Avg"],
        "rows": [
            ["BERT", "84.0/84.4", "89.0", "61.0", "86.3", "89.1", "89.5", "57.3", "93.0", "80.7"],
            ["Baseline (RoBERTa, same setup)", "84.1/83.9", "90.4", "69.3", "89.0", "89.3", "88.9", "56.8", "92.3", "82.5"],
            ["data2vec", "83.2/83.0", "90.9", "67.0", "90.2", "89.1", "87.2", "62.2", "91.8", "82.7"],
            ["data2vec + wav2vec 2.0 masking", "82.8/83.4", "91.1", "69.9", "90.0", "89.0", "87.7", "60.3", "92.4", "82.9"],
        ],
        "source": "Table 4 of the paper",
    },
    {
        "caption": "Ablation - which teacher feature to predict (speech, reduced setup): the FFN output works best; the raw self-attention output is unusable because pre-residual features are biased toward other time-steps.",
        "columns": ["Target layer", "WER"],
        "rows": [
            ["Self-attention output", "100.0"],
            ["FFN output", "13.1"],
            ["FFN + residual", "14.8"],
            ["End of block", "14.5"],
        ],
        "source": "Table 5 of the paper",
    },
    {
        "caption": "Ablation - speech masking parameters (Librispeech dev-other, no LM): span masking matters - shortening masks to length 5 badly hurts, while lengthening them also degrades.",
        "columns": ["Setting", "WER"],
        "rows": [
            ["Baseline (prob 0.65, len 10)", "17.1"],
            ["Mask prob 0.8", "17.2"],
            ["Mask prob 0.5", "17.3"],
            ["Mask len 5", "22.1"],
            ["Mask len 15", "18.9"],
        ],
        "source": "Table 8 of the paper",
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
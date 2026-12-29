#!/usr/bin/env python3
"""nsa: split mashed results_table into results_tables (one per key experiment)."""
import json

P = "data/papers/nlp/nsa-acl2025.json"
d = json.load(open(P))
assert d.get("results_table"), "no single table found (already converted?)"

TABLES = [
    {
        "caption": "General benchmarks after 270B-token pretraining (27B MoE); NSA wins 7 of 9 tasks.",
        "columns": ["Task", "Full Attention", "NSA"],
        "rows": [
            ["Average", "0.443", "0.456"],
            ["MMLU-PRO", "0.279", "0.286"],
            ["CMMLU", "0.576", "0.587"],
            ["BBH", "0.497", "0.521"],
            ["GSM8K", "0.486", "0.520"],
            ["DROP", "0.503", "0.545"],
            ["HumanEval", "0.335", "0.348"],
            ["MMLU", "0.567", "0.565"],
            ["MBPP", "0.482", "0.466"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "LongBench with a matched 2560-token budget per query; NSA beats every sparse-attention baseline.",
        "columns": ["Method", "LongBench avg"],
        "rows": [
            ["NSA", "0.469"],
            ["Full attention", "0.437"],
            ["Exact-Top", "0.423"],
            ["Quest", "0.392"],
            ["InfLLM", "0.383"],
            ["H2O", "0.303"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Reasoning post-training: distill DeepSeek-R1 with 10B tokens of 32k math traces; AIME 24 accuracy.",
        "columns": ["Generation limit", "Full Attention-R", "NSA-R"],
        "rows": [
            ["8k tokens", "0.046", "0.121"],
            ["16k tokens", "0.092", "0.146"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "Kernel efficiency on 8x A100 (Triton backend): KV tokens loaded per decode step and kernel speedups.",
        "columns": ["Metric", "Full Attention", "NSA"],
        "rows": [
            ["KV tokens loaded @ 8k context", "8192", "2048"],
            ["KV tokens loaded @ 16k context", "16384", "2560"],
            ["KV tokens loaded @ 32k context", "32768", "3584"],
            ["KV tokens loaded @ 64k context", "65536", "5632"],
            ["Forward speedup @ 64k", "1.0x", "9.0x"],
            ["Backward speedup @ 64k", "1.0x", "6.0x"],
            ["Forward speedup @ 8k", "1.0x", "2.1x"],
            ["Backward speedup @ 8k", "1.0x", "1.1x"],
        ],
        "source": "Table 4 of the paper",
    },
]

d["results_tables"] = TABLES
del d["results_table"]
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print(f"{P}: results_tables x{len(TABLES)}")
#!/usr/bin/env python3
"""Split chinchilla's single results_table into results_tables (one per key experiment).
Table numbers verified against the arXiv HTML (Tables 2, 3, 6, 7, 8, 9)."""
import json

PATH = "data/papers/nlp/chinchilla-arxiv2022.json"

TABLES = [
    {
        "caption": "Scaling exponents from the three estimation approaches versus the Kaplan prescription: compute is best split almost 50/50 between parameters and tokens, not 73/27.",
        "columns": ["Approach", "N_opt ~ C^a", "D_opt ~ C^b"],
        "rows": [
            ["Kaplan et al. (2020)", "0.73", "0.27"],
            ["1: training curves", "0.50 (0.488-0.502)", "0.50 (0.501-0.512)"],
            ["2: IsoFLOP profiles", "0.49 (0.462-0.534)", "0.51 (0.483-0.529)"],
            ["3: parametric fit", "0.46 (0.454-0.455)", "0.54 (0.542-0.543)"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Compute-optimal projections: at Gopher's budget the optimum is a 67B model trained on 1.5T tokens (Gopher itself is 280B/300B); doubling parameters must double tokens.",
        "columns": ["Scenario", "N_opt", "D_opt", "Compute"],
        "rows": [
            ["Gopher's budget", "67B", "1.5T tokens", "5.76e23 FLOPs"],
            ["Fixed at 175B parameters", "175B", ">4.2T tokens", "4.41e24 FLOPs"],
            ["Fixed at 1T parameters", "1T", "-", ">=1e26 FLOPs (>250 Gopher units)"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "MMLU, 5-shot average over 57 tasks: Chinchilla beats Gopher while using a quarter of the parameters, wins on 51 of 57 individual tasks, and beats the pre-registered expert forecast.",
        "columns": ["Model", "MMLU 5-shot avg %"],
        "rows": [
            ["Chinchilla (70B)", "67.6"],
            ["Expert forecast (June 2023)", "63.4"],
            ["Gopher (280B)", "60.0"],
            ["GPT-3 (175B)", "43.9"],
        ],
        "source": "Table 6 of the paper",
    },
    {
        "caption": "Reading comprehension: Chinchilla improves considerably over Gopher on every task, and beats the much larger MT-NLG 530B on LAMBADA.",
        "columns": ["Task", "Gopher (280B)", "Chinchilla (70B)", "MT-NLG (530B)"],
        "rows": [
            ["LAMBADA", "74.5", "77.4", "76.6"],
            ["RACE-middle", "75.1", "86.8", "-"],
            ["RACE-high", "71.6", "82.3", "-"],
        ],
        "source": "Table 7 of the paper",
    },
    {
        "caption": "Zero-shot commonsense reasoning: Chinchilla wins on every benchmark despite 4x fewer parameters than Gopher.",
        "columns": ["Benchmark", "Gopher (280B)", "Chinchilla (70B)"],
        "rows": [
            ["HellaSwag", "79.2", "80.8"],
            ["PIQA", "81.8", "81.8"],
            ["Winogrande", "70.1", "74.9"],
            ["SIQA", "50.6", "51.3"],
            ["BoolQ", "79.3", "83.7"],
        ],
        "source": "Table 8 of the paper",
    },
    {
        "caption": "Closed-book question answering: more compute-optimal training lifts both Natural Questions and TriviaQA - 35.5% on NQ at 64-shot was closed-book state of the art.",
        "columns": ["Benchmark (setting)", "Gopher (280B)", "GPT-3 (175B)", "Chinchilla (70B)"],
        "rows": [
            ["Natural Questions (5-shot)", "24.5", "-", "31.5"],
            ["Natural Questions (64-shot)", "28.2", "29.9", "35.5"],
            ["TriviaQA unfiltered (0-shot)", "52.8", "64.3", "67.0"],
        ],
        "source": "Table 9 of the paper",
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
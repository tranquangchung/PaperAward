#!/usr/bin/env python3
"""Split seq2seq's single results_table into results_tables (one per key experiment).
Numbers from the vetted 'experiments' prose (Tables 1 & 2 + reversal ablation)."""
import json

PATH = "data/papers/nlp/seq2seq-nips2014.json"

TABLES = [
    {
        "caption": "WMT'14 En->Fr direct translation, test ntst14, cased BLEU: reversing the source alone adds +4.4, and ensembling five differently-initialized models beats a single net with wider beam search.",
        "columns": ["Setup", "Test BLEU"],
        "rows": [
            ["Single forward LSTM, beam 12", "26.17"],
            ["Single reversed LSTM, beam 12", "30.59"],
            ["Ensemble of 5 reversed, beam 1", "33.00"],
            ["Ensemble of 2 reversed, beam 12", "33.27"],
            ["Ensemble of 5 reversed, beam 2", "34.50"],
            ["Ensemble of 5 reversed, beam 12", "34.81"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "Rescoring the baseline SMT system's public 1000-best lists (even average of SMT and LSTM log-probs): +3.2 BLEU over baseline, within 0.5 of the best WMT'14 system; oracle rescoring of the same lists would reach ~45.",
        "columns": ["System", "Test BLEU"],
        "rows": [
            ["Baseline SMT system", "33.30"],
            ["Cho et al. RNNenc-dec rescoring", "34.54"],
            ["Rescored, single forward LSTM", "35.61"],
            ["Rescored, single reversed LSTM", "35.85"],
            ["Rescored, ensemble of 5 reversed", "36.5"],
            ["Best WMT'14 system", "37.0"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Reversal ablation (targets untouched): reversal improves test perplexity and BLEU, and - against the authors' expectation - helps long sentences too, 'suggests that reversing the input sentences results in LSTMs with better memory utilization'.",
        "columns": ["Single forward LSTM", "Test perplexity", "Test BLEU"],
        "rows": [
            ["Without reversal", "5.8", "25.9"],
            ["With reversal", "4.7", "30.6"],
        ],
        "source": "Table 1 and Section 3 of the paper",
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
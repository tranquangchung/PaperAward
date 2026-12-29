#!/usr/bin/env python3
"""Split naturalspeech2's single results_table into results_tables (one per key experiment).
Table numbers verified against the arXiv HTML (Tables 3, 5, 6, 7, 9)."""
import json

PATH = "data/papers/speech/naturalspeech2-iclr2024.json"

TABLES = [
    {
        "caption": "CMOS vs NaturalSpeech 2 (12 judges, 20 utterances, 3 s prompts, speech-scoring-model filtering): NS2 sits at zero - on par with ground truth on LibriSpeech; YourTTS trails by 0.65/0.58. NS2 also beats VALL-E by 0.31 CMOS (Table 8).",
        "columns": ["System", "LibriSpeech", "VCTK"],
        "rows": [
            ["Ground Truth", "+0.04", "-0.30"],
            ["YourTTS", "-0.65", "-0.58"],
            ["NaturalSpeech 2", "0.00", "0.00"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "Speaker similarity (SMOS, zero-shot unseen speakers): a 1.25-point margin over YourTTS on LibriSpeech even though YourTTS saw 97 of the 108 VCTK speakers in training and NS2 saw none.",
        "columns": ["System", "LibriSpeech", "VCTK"],
        "rows": [
            ["Ground Truth", "3.33", "3.86"],
            ["NaturalSpeech 2", "3.28", "3.20"],
            ["YourTTS", "2.03", "2.43"],
        ],
        "source": "Table 5 of the paper",
    },
    {
        "caption": "Robustness (WER via ASR): NS2 beats YourTTS everywhere - and on VCTK its 6.99 is better than the ground-truth recordings' 9.49, attributed to VCTK noise and no ASR fine-tuning on that domain.",
        "columns": ["System", "LibriSpeech", "VCTK"],
        "rows": [
            ["Ground Truth", "1.94", "9.49"],
            ["NaturalSpeech 2", "2.26", "6.99"],
            ["YourTTS", "7.10", "14.80"],
        ],
        "source": "Table 6 of the paper",
    },
    {
        "caption": "Intelligibility on 50 particularly hard sentences (from FastSpeech): NS2 makes zero repeat/skip/error sentences, while autoregressive and previous models fail substantially (VALL-E's rate is not reported numerically).",
        "columns": ["Model", "% error sentences"],
        "rows": [
            ["Transformer TTS", "34"],
            ["Tacotron (autoregressive)", "24"],
            ["NaturalSpeech 2", "0"],
            ["VALL-E", "- (fails substantially)"],
        ],
        "source": "Table 7 of the paper",
    },
    {
        "caption": "Ablations (prompt vs synthesized speech): every component pulls its weight - the speech prompt is load-bearing for convergence, duration/pitch prompts halve the pitch statistics gap, and the RVQ loss and two-stage query attention protect prosody similarity.",
        "columns": ["Ablation", "Outcome"],
        "rows": [
            ["Full NaturalSpeech 2", "pitch-mean diff 10.11"],
            ["Without duration & pitch prompt", "pitch-mean diff 21.69"],
            ["Without diffusion speech prompt", "training fails to converge"],
            ["Without RVQ cross-entropy loss", "prosody similarity degrades"],
            ["Without two-stage query attention", "prosody similarity degrades (detail leakage)"],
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
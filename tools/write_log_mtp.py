import json

log = {
    "id": "multi-token-prediction-icml2024",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [],
    "unsure": [
        "figure_anim field present: owner rule 2026-12-26 forbids hand-made animations; finding only, field not deleted by reviewer.",
        "results_tables[0] caption cites '(Table S12)': paper source uses unnumbered tables; printed numbering unverifiable from arXiv source, caption content otherwise matches tables/all_res.tex.",
        "results_tables[1] caption cites '(Table S3)': same printed-numbering caveat as above.",
        "paper_figures label 'Figure 8': printed figure number unverifiable from source (source uses \\label, no printed numbers); figure content itself matches figures/poly.tex.",
        "paper_figures[3] caption cross-ref 'Figure S16': supplementary numbering unverifiable from arXiv source; caption body verbatim matches figures/poly.tex.",
        "experiments claim (1) '13B model solving 12% more HumanEval and 17% more MBPP': these exact numbers do not appear in the paper text or tables; intro.tex says 'solving around 15% more code problems on average'; possibly read off the scaling figure graphic (data not in source tree). Absence-of-detail rule: no edit.",
        "experiments claim (7) summarization part 'summarization ... favor n=2 at 200B with the gap shrinking or reversing at 500B': combined.txt:163 says both n=2 and n=4 improve over baseline at both 200B and 500B with no ranking stated; the 500B reversal is GSM8K-specific (line 167). Possibly read off the summarize_scale figure. Ambiguous compression: no edit."
    ],
    "verdict": "ok"
}

with open("data/reviews_claude/multi-token-prediction-icml2024.json", "w") as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
import json
ev = "tex:67 'Sebastijan Duman" + chr(123) + "v c" + chr(125) + "i" + chr(123) + "'c" + chr(125) + "' (NEC Labs Europe) — printed name is Sebastijan Dumančić"
log = {
    "id": "tkgc-sequence-encoders-emnlp2018",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [{
        "field": "authors[1]",
        "what": "Author name corrected 'Sebastian Dumančić' -> 'Sebastijan Dumančić'",
        "evidence": ev,
    }],
    "unsure": [
        "figure_anim field present (owner rule 2026-12-26: no hand animations) — logged, not deleted",
        "self_check[0] answer extrapolates 'nearly all test dates were seen in training'; paper only says enough training examples exist on YAGO15k/Wikidata — consistent, not proven wrong",
        "results_takeaway 'digit sequences generalize to unseen dates' is mechanism-consistent inference; 'generalize' not literal in paper text, but tex:108 supports it (RNN inductive bias for parameter sharing among similar timestamps)",
    ],
    "verdict": "fixed",
}
with open("data/reviews_claude/tkgc-sequence-encoders-emnlp2018.json", "w") as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print("log written")
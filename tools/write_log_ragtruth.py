import json

log = {
    "id": "ragtruth-acl2024",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        {
            "field": "method",
            "what": "Overstated adjudication: 'every disagreement goes to a third reviewer... effectively triple-checked' -> only considerable differences get a third review.",
            "evidence": ".cache/2401.00396_full.txt:363-365: 'In cases where there is a considerable difference between the two annotations, a third review is undertaken.'"
        },
        {
            "field": "pseudocode",
            "what": "Step 6 'a third reviewer adjudicates every disagreement' -> 'adjudicates considerable disagreements'.",
            "evidence": ".cache/2401.00396_full.txt:363-365: 'In cases where there is a considerable difference between the two annotations, a third review is undertaken.'"
        }
    ],
    "unsure": [
        "figure_anim field present — violates owner no-hand-animations rule (2026-12-26); logged, not deleted.",
        "Figure 4 '2.5% subtle-conflict recall': PDF text extraction of bar charts runs in drawing order, so bar-to-legend grouping is unverifiable.",
        "discussion D5 '328 of 450' is group-specific (Table 7: 328 on the Llama/Mistral row; GPT row is 448), not corpus-wide.",
        "Annotation flags inaccurate_input / incorrect_refusal / truncated_answer (method, pseudocode Step 5, walkthrough) appear nowhere in the paper text or v1 source; likely from the authors' repo — absence is not proof of wrongness."
    ],
    "verdict": "fixed"
}

with open("data/reviews_claude/ragtruth-acl2024.json", "w", encoding="utf-8") as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print("log written")
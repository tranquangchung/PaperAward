import json

log = {
    "id": "pkinet-cvpr2024",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        {
            "field": "experiments",
            "what": "36-epoch schedule was misattributed ('noted for some detectors'); it is DIOR-R's training schedule",
            "evidence": "p. text :882-884: 'Models are trained with 30 epochs, 30 epochs, 60 epochs, and 36 epochs for DOTA-v1.0, DOTA-v1.5, HRSC2016, and DIOR-R.'",
        },
        {
            "field": "results_tables[1] (DOTA-v1.0 backbone swap-in, O-RCNN row)",
            "what": "'+2.52 over LSKNet' -> '+2.52 over the ResNet-50 baseline (78.39 vs 75.87)': the +2.52 gain is PKINet-S over O-RCNN with ResNet-50 (78.39-75.87=2.52); vs LSKNet-S 77.49 the gain is only 0.90",
            "evidence": "p. text :906-908: 'PKINet-S also excels, improving by 2.52% with just 58.8% of the parameters and 81.53% of the compute of ResNet-50.' Table 2 O-RCNN row: R50 75.87 -> PKINet-S 78.39",
        },
        {
            "field": "results_takeaways[0].evidence",
            "what": "'beats ResNet-50' -> 'beats ResNet-18 by 3.67 mAP': paper compares PKINet-T against ResNet-18; 36.7%/59.6% match the R18 anchor (4.1/11.2, 22.7/38.1), vs R50 they would be ~17.6%",
            "evidence": "p. text :902-904: 'PKINet-T outperforms by 3.67% using only 36.7% of the parameters and 59.6% of the compute needed by ResNet-18.' Table 1: R18 11.2M/38.1G, PKINet-T 4.13M/22.70G",
        },
    ],
    "unsure": [
        "Owner rule (no hand animations): file has a 'figure_anim' field; left untouched, logged per 2026-12-26 rule.",
        "experiments says DOTA results are 'test-time-evaluated at IoU 0.5'; paper reports mAP at IoU 0.5 but does not use the phrase 'test-time evaluated' - soft claim, no edit.",
        "Fig-1 annotation for S2ANet shows (+3.62) while Table 2 swap-in implies +3.71 (74.12->77.83); internal paper discrepancy, JSON does not cite either.",
    ],
    "verdict": "fixed",
}

out = "data/reviews_claude/pkinet-cvpr2024.json"
with open(out, "w", encoding="utf-8") as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print("wrote", out)
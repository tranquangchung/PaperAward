import json

log = {
    "id": "pixart-sigma-eccv2024",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        "results_tables[2] caption: 'Training time per image with and without KV token compression' -> 'Training and test latency across resolutions with KV token compression (Table 3d).' (Table 3d is Train/Test Latency, not time per image with/without compression)",
        "results_tables[2] columns: 'Time without (s)'/'Time with (s)' -> 'Train Latency (s/Iter@32BS)'/'Test Latency (s/Img)' (tex tables/ablation.tex lines 77-78); rows unchanged (56/58, 37/38, 191/91, 125/60 verified)",
        "results_takeaways[0] evidence: 'At 4K, ratio 4 drops per-image time from 191s to 60s' mixed columns (191=Train@4K R1, 60=Test@4K R4) -> 'At 4K, ratio 4 cuts training latency from 191s to 125s per iteration and test latency from 91s to 60s per image' (rows '4K & 1 & 191 & 91' and '4K & 4 & 125 (-35%) & 60 (-34%)')"
    ],
    "notes": "Previously verified fully (Tables 2,3a-d,4, GPU-days, 9% claim, DMD/LCM cells OK). Backlog re-run after audit claim; only 30-min mtime gate applied per session rule.",
    "verdict": "fixed"
}

p = 'data/reviews_claude/pixart-sigma-eccv2024.json'
with open(p, 'w', encoding='utf-8') as f:
    json.dump(log, f, ensure_ascii=False, indent=1)
print('log written:', p)
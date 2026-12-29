import json
P = "data/papers/vision/adaptive-caching-iccv2025.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/adaptive-caching-iccv2025/fig4.png", "source": "Figure 4 of the paper", "steps": [
    {"caption": "Overview of Adaptive Caching: on the left, the baseline diffusion transformer computes every block at every diffusion step, while the caching version skips or reuses selected blocks; on the right, a single block shows how cached intermediate outputs are reused in later steps."},
    {"caption": "Top left: the baseline DiT processes each of the diffusion steps by running all of its stacked blocks (STA, cross-attention, MLP layers), so the full cost is paid at every step.", "focus": [[0.02, 0.03, 0.45, 0.48]]},
    {"caption": "Bottom left: with Adaptive Caching, only a subset of blocks is actually computed at each step; the remaining blocks reuse cached results from an earlier step, giving each step its own caching schedule.", "focus": [[0.02, 0.52, 0.45, 1.0]]},
    {"caption": "The decision rule: an indicator computed from the distance between the features at step t+k and at step t determines which blocks must be computed at the current step and which can be skipped.", "focus": [[0.08, 0.46, 0.44, 0.62]]},
    {"caption": "Right, detailed view: when a block is skipped at step t, its cached outputs from step t+k are simply added back — the cross-attention and MLP results from the earlier step are reused instead of recomputed.", "focus": [[0.5, 0.03, 1.0, 0.9]]},
    {"caption": "Legend at the bottom right: solid arrows are computed now, dashed arrows are skipped, and green arrows mark outputs reused from the cache, which is where the speedup comes from.", "focus": [[0.52, 0.86, 1.0, 1.0]]}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
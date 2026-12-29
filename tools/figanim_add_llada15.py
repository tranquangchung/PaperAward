import json
P = "data/papers/nlp/llada15-acl2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/llada15-acl2025/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "Overview of VRPO for diffusion language model preference tuning. The left panel shows the naive variant that samples four separate rollout groups; the right panel shows the proposed VRPO with optimal timestep allocation and antithetic sampling, which cuts this down to two shared groups before the loss is computed."},
        {"caption": "Far left: the input sample data — a winning response (blue blocks) and a losing response (green blocks), where each block is a token to be unmasked during decoding.", "focus": [[0.0, 0.0, 0.13, 1.0]]},
        {"caption": "Left panel, the naive variant: four separate rollout batches are needed — policy rollouts on the winning and losing responses plus reference-model rollouts on both — and each batch wastes most sampled tokens because only the masked positions at one timestep carry gradient signal.", "focus": [[0.13, 0.0, 0.58, 1.0]]},
        {"caption": "Right panel, VRPO: only two rollout batches are sampled, one per response, and each is shared with the reference model via the red 'share' arrows — antithetic sampling makes the two share the same masked positions, and optimal allocation spreads the four timesteps across positions so every sample contributes.", "focus": [[0.58, 0.0, 0.90, 1.0]]},
        {"caption": "Far right: the shared rollouts feed directly into the DPO-style exponential loss, giving an unbiased estimator of the preference objective at a fraction of the sampling cost of the naive variant.", "focus": [[0.90, 0.0, 1.0, 1.0]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
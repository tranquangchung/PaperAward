import json

P = "data/papers/vision/resampling-forcing-arxiv2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/resampling-forcing-arxiv2025/fig4.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {
            "caption": "The Resampling Forcing framework in one picture: an autoregressive resampling loop at the top, its parallel training form at the bottom left, and the causal attention mask that ties them together at the bottom right."
        },
        {
            "caption": "Panel (a): the causal transformer generates the next video frame, and that frame is re-noised to a sampled diffusion timestep and fed back in as the input for the following frame. Training therefore sees the same kind of imperfect history the model produces at inference time.",
            "focus": [[0.16, 0.0, 0.85, 0.48]]
        },
        {
            "caption": "Each generated frame is stored in the key-value cache for the next step, with the cached history detached by stop-gradient so training signal only flows through the current prediction.",
            "focus": [[0.33, 0.25, 0.62, 0.52]]
        },
        {
            "caption": "Panel (b): at training time the loop collapses. Every frame of the clip is denoised in parallel through a single causal transformer pass, and a diffusion loss is applied to all frame predictions at once.",
            "focus": [[0.20, 0.48, 0.58, 1.0]]
        },
        {
            "caption": "Panel (c): the causal mask makes the parallel pass equivalent to the autoregressive one. Each frame attends only to the clean and resampled-noise frames at earlier positions, reproducing the left-to-right dependency inside a single forward pass.",
            "focus": [[0.56, 0.45, 1.0, 1.0]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
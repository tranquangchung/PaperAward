import json

P = "data/papers/vision/metamorph-iccv2024.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/metamorph-iccv2024/fig1-vpit.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "MetaMorph trains one autoregressive model to generate both text and visual tokens; at inference an adapted diffusion model renders the visual tokens into images."},
        {"caption": "In Visual-Predictive Instruction Tuning, a pretrained LLM is finetuned to generate text and visual tokens through separate text and vision heads; the adapter and heads are trainable while the vision encoder stays frozen.",
         "focus": [[0.0, 0.12, 0.23, 1.0]]},
        {"caption": "At inference, the same autoregressive model follows instructions, while the frozen encoder and adapter feed visual tokens back as input.",
         "focus": [[0.23, 0.10, 0.56, 1.0]]},
        {"caption": "An adapted diffusion model with a projector turns the generated visual tokens into a real image, without touching the LLM.",
         "focus": [[0.55, 0.08, 0.64, 0.62]]},
        {"caption": "Example: asked for a metamorphosis, the model writes an image request, the diffusion model draws a butterfly, and the same model answers questions about it.",
         "focus": [[0.66, 0.10, 1.0, 1.0]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
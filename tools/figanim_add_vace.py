import json
P = "data/papers/vision/vace-iccv2025.json"
with open(P) as f:
    d = json.load(f)
d["figure_anim"] = {
    "figure": "assets/figs/vace-iccv2025/fig3-framework.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "The VACE framework: two training strategies on the left, the generation pipeline in the middle, and the concept-decoupling branch on the right."},
        {"caption": "(a) Fully fine-tuning: video and context tokens are concatenated and fed into the DiT, whose every block is trainable (flame icons).", "focus": [[0.01, 0.02, 0.16, 0.97]]},
        {"caption": "(b) Context adapter tuning: the DiT blocks stay frozen (snowflakes) while a parallel stack of trainable context blocks (flames) processes context tokens and exchanges information with the DiT through arrows.", "focus": [[0.16, 0.02, 0.48, 0.97]]},
        {"caption": "Middle: the noisy latent and the VCU (reference frames plus a prompt) are encoded by three tokenizers, one each for video, text, and context.", "focus": [[0.48, 0.05, 0.76, 0.60]]},
        {"caption": "The tokenized streams pass through the transformer blocks, and the VAE decoder turns the result back into video frames.", "focus": [[0.50, 0.58, 0.74, 0.98]]},
        {"caption": "Right: concept decouple splits the inputs into reactive, inactive, and mask concepts; context latent encode and the trainable context embedder turn them into embeddings for the context blocks.", "focus": [[0.76, 0.02, 0.99, 0.97]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
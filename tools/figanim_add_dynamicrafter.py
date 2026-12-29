import json

P = "data/papers/vision/dynamicrafter-eccv2024.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/dynamicrafter-eccv2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "DynamiCrafter: the top row is the image-to-video diffusion pipeline, the bottom row the learnable context branch, with the legend on the right."},
        {"caption": "The input image x is encoded by a frozen VAE encoder into the latent z0, then diffused into the noisy latent zt.", "focus": [[0.02, 0.19, 0.40, 0.50]]},
        {"caption": "The frame rate and the text prompt condition generation through an embedding layer and a frozen CLIP text encoder.", "focus": [[0.14, 0.01, 0.40, 0.19]]},
        {"caption": "The denoising U-Net removes noise step by step; a random frame x^m is selected and repeated to provide the context frames.", "focus": [[0.43, 0.17, 0.59, 0.50]]},
        {"caption": "Dual-stream image injection: the frozen CLIP image encoder and the repeated context latents feed a stack of query transformers with learnable context queries P.", "focus": [[0.015, 0.52, 0.59, 0.99]]},
        {"caption": "The spatial dual-attention transformer combines text features, context cross-attention with tanh gating, and the input features into the output Fctx.", "focus": [[0.59, 0.52, 0.84, 0.99]]},
        {"caption": "Finally the predicted mean is turned back into the video: the frozen VAE decoder renders the animated frames from z0.", "focus": [[0.60, 0.18, 1.00, 0.50]]}
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
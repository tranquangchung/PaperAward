import json

P = "data/papers/vision/stablecam-iccv2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/stablecam-iccv2025/fig4.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {"caption": "Stable Virtual Camera trains a multi-view diffusion model at a fixed sequence length, then samples at variable sequence lengths with procedural two-pass sampling."},
        {"caption": "Training uses a fixed $M$-in $N$-out schedule: a set of input views and target views is assembled into one fixed-length sequence for the multi-view diffusion model.",
         "focus": [[0.0, 0.02, 0.34, 0.52]]},
        {"caption": "Each input view is encoded twice: frozen CLIP produces a global embedding, and a frozen VAE encoder produces the latent image tokens.",
         "focus": [[0.36, 0.02, 0.67, 0.45]]},
        {"caption": "The camera trajectory of each view is described by Plücker ray embeddings, which are concatenated with the latents so the model knows where every view sits in space.",
         "focus": [[0.33, 0.36, 0.63, 0.53]]},
        {"caption": "Inside the model, a 2D convolution, an optional 3D convolution, and 2D/3D attention layers process the sequence; cross-attention injects the CLIP embedding averaged over input views, with adaptive layer norm conditioning on camera information.",
         "focus": [[0.60, 0.02, 1.0, 0.53]]},
        {"caption": "At sampling time, procedural two-pass sampling first generates a coarse trajectory and then anchor views along it, so the camera path is planned before any fine detail is committed.",
         "focus": [[0.0, 0.53, 0.66, 1.0]]},
        {"caption": "Finally the target views are generated in overlapping chunks along the anchor trajectory; each chunk conditions on previously generated chunks, letting the video extend to any length.",
         "focus": [[0.66, 0.53, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
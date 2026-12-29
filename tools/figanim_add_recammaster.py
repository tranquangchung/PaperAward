import json
P = "data/papers/vision/recammaster-iccv2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/recammaster-iccv2025/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "ReCamMaster re-shoots a source video from a novel camera trajectory: a latent diffusion model reconstructs the target video while conditioned on the source video, the target camera pose, and a text prompt."},
        {"caption": "Overall architecture: 3D-VAE encoders map source and target videos to latents, noise is added and patchified, a DiT block denoises the target latent, and the 3D-VAE decoder turns it back into video.", "focus": [[0.06, 0.10, 0.27, 0.82]]},
        {"caption": "Frame-dimension conditioning (proposed): source and target latents are concatenated along the frame dimension and share one denoising branch; only the 3D-attention and projector layers are trained for the new condition while the rest stay frozen.", "focus": [[0.27, 0.12, 0.47, 0.82]]},
        {"caption": "Channel-dimension conditioning (baseline): the source latent is concatenated as extra channels and patchified with the target, forcing every network layer to be retrained.", "focus": [[0.47, 0.12, 0.68, 0.82]]},
        {"caption": "View-dimension conditioning (baseline): source and target run as parallel streams that exchange information only at a view-attention layer, leaving spatial and temporal attention separate per stream.", "focus": [[0.68, 0.12, 0.95, 0.82]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
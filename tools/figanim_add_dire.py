import json

P = "data/papers/vision/dire-iccv2023.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/dire-iccv2023/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "DIRE fingerprints diffusion fakes by measuring reconstruction: the input image is inverted into noise, denoised back by DDIM, and the leftover residual is the signal."
        },
        {
            "caption": "Start with the input image $x_0$ - a photo that may be real or diffusion-generated - whose origin DIRE must decide.",
            "focus": [[0.63, 0.16, 0.78, 0.47]]
        },
        {
            "caption": "DDIM inversion (Eqn. 8) walks $x_0$ backward through $x_{\\tau_1}$ and $x_{\\tau_2}$, progressively stripping structure until pure noise $x_T$ remains.",
            "focus": [[0.0, 0.0, 0.78, 0.66]]
        },
        {
            "caption": "Reconstruction runs the reverse: DDIM (Eqn. 5) denoises $x_T$ step by step - $x'_{\\tau_2}$, $x'_{\\tau_1}$ - back toward an image $x'_0$.",
            "focus": [[0.0, 0.33, 0.78, 0.99]]
        },
        {
            "caption": "DIRE is simply the residual image between the original $x_0$ and the reconstruction $x'_0$, exactly as Eqn. (9) defines it.",
            "focus": [[0.63, 0.16, 0.78, 0.47], [0.83, 0.32, 0.98, 0.74], [0.63, 0.51, 0.78, 0.85]]
        },
        {
            "caption": "Takeaway: diffusion fakes reconstruct almost perfectly, leaving a tiny residual, while real photos leave a large, object-shaped one.",
            "focus": [[0.83, 0.33, 0.97, 0.74]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False))
    f.write("\n")
print("written", len(d["figure_anim"]["steps"]), "steps")
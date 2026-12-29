import json

path = "data/papers/ml/progressive-distillation-iclr2022.json"
d = json.load(open(path))
assert d.get("figure_anim") is None, "figure_anim already set"

d["figure_anim"] = {
    "figure": "assets/figs/progressive-distillation-iclr2022/progressive-distillation.png",
    "source": "Figure 1: A visualization of two iterations of our proposed progressive distillation algorithm. A sampler f(z; η), mapping random noise ϵ to samples x in 4 deterministic steps, is distilled into a new sampler f(z; θ) taking only a single step. The original sampler is derived by approximately integrating the probability flow ODE for a learned diffusion model, and distillation can thus be understood as learning to integrate in fewer steps, or amortizing this integration into the new sampler.",
    "steps": [
        {
            "caption": "Three green chains turn a noise vector $\\epsilon$ (top, $t=1$) into an image $\\mathbf{x}$ (bottom, $t=0$). The leftmost chain is the original sampler: four deterministic steps, each written as $f$ applied to the previous state.",
            "focus": None,
        },
        {
            "caption": "The original four-step sampler: $\\mathbf{z}_{3/4} = f(\\mathbf{z}_1; \\eta)$, then $\\mathbf{z}_{1/2} = f(\\mathbf{z}_{3/4}; \\eta)$, then $\\mathbf{z}_{1/4} = f(\\mathbf{z}_{1/2}; \\eta)$, and finally $\\mathbf{x} = f(\\mathbf{z}_{1/4}; \\eta)$. The subscripts are the remaining time fraction — each arrow integrates the probability flow ODE a quarter of the way.",
            "focus": [
                [
                    0.0,
                    0.1,
                    0.42,
                    1.0,
                ],
            ],
        },
        {
            "caption": "The yellow Distillation arrows are the algorithm: a sampler that takes many steps teaches a new sampler to take half as many. The top arrow replaces four steps with two ($\\mathbf{z}_{1/2}$ straight to $\\mathbf{x}$); the bottom arrow does the same for the second half of the trajectory.",
            "focus": [
                [
                    0.36,
                    0.28,
                    0.58,
                    0.85,
                ],
            ],
        },
        {
            "caption": "After the first iteration, the middle chain has only two green steps — the distilled sampler still uses parameters $\\eta$ but each step covers half as much time.",
            "focus": [
                [
                    0.48,
                    0.1,
                    0.62,
                    1.0,
                ],
            ],
        },
        {
            "caption": "A second distillation halves the two steps into one: the rightmost chain maps $\\mathbf{x} = f(\\mathbf{z}_1; \\theta)$ directly from noise to image with new parameters $\\theta$. Repeating this halving is the whole method — at one step per sample the diffusion model becomes as cheap as a GAN.",
            "focus": [
                [
                    0.68,
                    0.1,
                    1.0,
                    1.0,
                ],
            ],
        },
    ],
}

with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
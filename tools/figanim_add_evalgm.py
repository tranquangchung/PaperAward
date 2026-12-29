"""Idempotent: add figure_anim to eval-generative-models-iclr2016.json."""
import glob
import json

P = glob.glob("data/papers/*/eval-generative-models-iclr2016.json")[0]
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/eval-generative-models-iclr2016/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Four density panels on the same data: a single isotropic Gaussian fitted to a two-component Gaussian mixture by minimizing KL divergence, maximum mean discrepancy, or JS divergence. Only MMD and JS track the elongated lower mode; KL spreads into large circles instead."
        },
        {
            "caption": "The data: a small tight mode on top and a larger irregular mode below, drawn as contours over a heatmap.",
            "focus": [[0.02, 0.03, 0.25, 1.0]]
        },
        {
            "caption": "Minimizing KL divergence pushes the fitted Gaussian to cover both modes at once, producing wide concentric circles that miss the sharp structure of the data.",
            "focus": [[0.26, 0.03, 0.5, 1.0]]
        },
        {
            "caption": "Minimizing maximum mean discrepancy fits a Gaussian much closer to the data's overall shape, hugging the lower mode instead of sweeping across the whole plane.",
            "focus": [[0.51, 0.03, 0.74, 1.0]]
        },
        {
            "caption": "Minimizing JS divergence gives a similarly tight fit to the dominant mode.",
            "focus": [[0.75, 0.03, 0.99, 1.0]]
        },
        {
            "caption": "The lesson behind the picture: the choice of divergence changes what a simple model learns, which motivates evaluating generative models with divergences chosen to reflect the application."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", P)
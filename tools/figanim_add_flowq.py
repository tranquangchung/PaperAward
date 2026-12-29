"""Add figure_anim to flow-q-learning-icml2025 (idempotent)."""
import glob
import json

p = glob.glob("data/papers/*/flow-q-learning-icml2025.json")[0]
with open(p) as fh:
    d = json.load(fh)

d["figure_anim"] = {
    "figure": "assets/figs/flow-q-learning-icml2025/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Flow Q-learning distills a multi-step flow policy into a single-step policy that the value function can train directly. The top row shows the behavior-cloning flow policy morphing a simple ring of samples into a complex butterfly-shaped action distribution; the bottom row shows the distilled one-step policy reproducing the same result in a single shot."
        },
        {
            "caption": "Top: the pre-trained behavior-cloning flow policy starts from a simple, nearly circular sample distribution and, as its integration time progresses, gradually deforms it into a rich multi-modal action distribution.",
            "focus": [[0.0, 0.0, 0.80, 0.50]]
        },
        {
            "caption": "The bottleneck: producing one action requires many sequential integration steps of the flow, and value functions cannot be trained through that chain, so the strong generative policy stays unusable for offline reinforcement learning.",
            "focus": [[0.58, 0.40, 1.0, 0.98]]
        },
        {
            "caption": "Bottom: a one-step policy is distilled from the flow so that it maps the initial noise directly to the final, complex action distribution in a single forward pass.",
            "focus": [[0.0, 0.50, 0.62, 0.95]]
        },
        {
            "caption": "Because the one-step policy is differentiable in a single step, the value function can backpropagate its improvement signal through it, resolving the tug-of-war between behavioral cloning and value maximization without extra regularization.",
            "focus": [[0.62, 0.50, 1.0, 0.98]]
        },
        {
            "caption": "Result: a flow-quality action distribution obtained in one evaluation step, and a stable offline reinforcement learning objective that avoids the instability of naive approaches."
        }
    ]
}

with open(p, "w") as fh:
    fh.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", p)
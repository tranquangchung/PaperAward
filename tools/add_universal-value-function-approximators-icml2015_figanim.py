import json

P = "data/papers/ml/universal-value-function-approximators-icml2015.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/uvfa-icml2015/fig1_arch.png", fig["file"]

steps = [
    {
        "caption": "Three training architectures for one value function $V(s,g)$ side by side. Left: a single concatenated network. Center: a two-stream design with separate sub-networks $\\phi$ and $\\psi$ joined at $h$. Right: the two-stream model decomposed for two-stage training, split into three sub-diagrams by dotted lines. Blue dashed boxes mark learning targets; solid boxes are the trainable networks.",
        "focus": None,
    },
    {
        "caption": "Left: the concatenated baseline. States $s$ and goals $g$ are fed into one network (cloud) $F$, which is trained end-to-end against the blue dashed target $V(s,g)$ at the top.",
        "focus": [[0.0, 0.03, 0.219, 0.99]],
    },
    {
        "caption": "Center: the two-stream architecture. $s$ goes into embedding network $\\phi$ and $g$ into $\\psi$; their outputs are combined by $h$, and the whole model is trained against the dashed target $V(s,g)$.",
        "focus": [[0.222, 0.03, 0.532, 0.99]],
    },
    {
        "caption": "Right, first two sub-diagrams of two-stage training. The state network $\\phi$ is trained as a multi-variate regressor to predict the target embedding $\\hat{\\phi}(s)$ (dashed box), and the goal network $\\psi$ likewise to predict $\\hat{\\psi}(g)$ — targets computed beforehand by matrix factorization, so the two can be trained independently in parallel.",
        "focus": [[0.535, 0.06, 0.812, 0.99]],
    },
    {
        "caption": "Right, last sub-diagram. With frozen embeddings $\\hat{\\phi}(s)$ and $\\hat{\\psi}(g)$ as inputs, the combining function $h$ is fitted by ordinary supervised regression toward the dashed target $V(s,g)$ — no end-to-end training through the embeddings.",
        "focus": [[0.818, 0.06, 1.0, 0.99]],
    },
]

d["figure_anim"] = {"figure": fig["file"], "source": fig["caption"], "steps": steps}
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
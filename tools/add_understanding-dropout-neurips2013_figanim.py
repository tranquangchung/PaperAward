import json

PATH = "data/papers/ml/understanding-dropout-neurips2013.json"
FIG = "assets/figs/understanding-dropout-neurips2013/fig1-approx.png"

d = json.load(open(PATH))
assert d.get("figure_anim") is None
fig = d["paper_figures"][0]
assert fig["file"] == FIG, fig["file"]

steps = [
    {
        "caption": "Validation of the paper's approximation theory on simulations: four rows for hidden layers 1–4, each with a left and right panel. Every panel plots a difference against the ensemble average $E(O)$ on a shared vertical scale of $\\pm 0.10$. Left column: the error $E(O) - NWGM(O)$, its second-order approximation from Equation 20 (circles), and the bound from Equation 22 (dashed curve). Right column: the gap between the true ensemble average $E(O)$ and the final neuron prediction $O^*$. In every panel the points stay close to zero, so the approximations track the ensemble behavior at a typical fixed input.",
        "focus": None,
    },
    {
        "caption": "Left panel, hidden layer 1: the blue dashed bound (Equation 22) is a sine-like curve, near $+0.10$ around $E(O) \\approx 0.25$ and near $-0.10$ around $E(O) \\approx 0.75$. The second-order approximation circles and the red $E(O) - NWGM(O)$ points hug the zero line for $E(O) \\lesssim 0.5$, where the two curves are close, while the bound stays wider.",
        "focus": [[0.082, 0.118, 0.492, 0.317]],
    },
    {
        "caption": "Left panel, hidden layer 4: as the network deepens, the approximation circles spread much wider — from about $+0.05$ down to below $-0.05$ for $E(O)$ between $0.5$ and $1.0$ — drifting away from the tight cloud of red points around zero. The gap between approximation and bound widens with depth, which is exactly why the layer-wise argument is needed.",
        "focus": [[0.082, 0.688, 0.492, 0.886]],
    },
    {
        "caption": "Right panel, hidden layer 1: the difference between the true ensemble average $E(O)$ and the final neuron prediction $O^*$ is tiny — the red points sit essentially on the zero line across the whole range of $E(O)$, with the dashed Equation 22 bound above and below. A single neuron with scaled weights already reproduces the ensemble here.",
        "focus": [[0.500, 0.118, 0.888, 0.317]],
    },
    {
        "caption": "Right panel, hidden layer 4: even at the deepest layer the $E(O) - O^*$ points remain a narrow band around zero, only mildly wider than in layer 1. The single-neuron prediction keeps pace with the full ensemble, supporting the paper's claim that one forward pass with scaled weights matches the exponential ensemble.",
        "focus": [[0.500, 0.688, 0.888, 0.886]],
    },
]

d["figure_anim"] = {"figure": FIG, "source": fig["caption"], "steps": steps}

with open(PATH, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
import json

P = "data/papers/ml/stochastic-backprop-icml2014.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/stochastic-backprop-icml2014/fig1-graph-model.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "A deep linear Gaussian model pairs a generative network with a recognition network; the figure shows its graphical model and the full computational graph used for training."},
        {"caption": "The graphical model: hidden states propagate over time steps and are tied together by the shared generative parameters, producing the visible data.", "focus": [[0.0, 0.0, 0.22, 1.0]]},
        {"caption": "Black arrows are the forward pass of sampling: the recognition model reads the data while the generative model produces samples, with solid lines carrying deterministic activations and dotted lines carrying samples.", "focus": [[0.24, 0.0, 1.0, 1.0]]},
        {"caption": "The stochastic units sit in the middle, with a mean and a scale that turn deterministic activations into samples before they reach the other network.", "focus": [[0.52, 0.10, 0.70, 0.62]]},
        {"caption": "Red arrows are the backward pass for gradients: where activations are deterministic, ordinary backpropagation flows, and where samples cross the stochastic units, stochastic backpropagation supplies the gradient instead.", "focus": [[0.24, 0.10, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
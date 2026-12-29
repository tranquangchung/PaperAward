import json

P = "data/papers/ml/svrg-nips2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/svrg-nips2013/fig1.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Training a convex multiclass logistic regression on MNIST, comparing the paper's SVRG method against stochastic gradient descent at several fixed learning rates, across three measurements that together tell the speedup story."},
        {"caption": "Panel (a) plots the training loss over passes through the data. The SGD curves fall quickly at first, then jitter around a plateau set by their learning rate, while the SVRG curve drops steeply and settles at a noticeably lower loss.", "focus": [[0.0, 0.0, 0.28, 1.0]]},
        {"caption": "Panel (b) tracks the gap between current and optimal loss on a log scale. The SGD runs stall within a few orders of magnitude of the optimum, whereas SVRG keeps descending to near machine precision.", "focus": [[0.30, 0.0, 0.63, 1.0]]},
        {"caption": "Panel (c) reveals why: the variance of the gradient estimate. SGD estimates stay noisy forever, while SVRG's variance collapses by many orders of magnitude as the iterate approaches the optimum.", "focus": [[0.64, 0.0, 1.0, 1.0]]},
        {"caption": "Taken together, the three panels show the mechanism claimed by the method: periodically refreshing gradients against a saved snapshot cancels estimation noise, so variance reduction — not just careful step-size tuning — is what makes the loss reach its lowest values."},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
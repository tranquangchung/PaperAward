"""Idempotent: add figure_anim to feddyn-iclr2021.json."""
import glob
import json

P = glob.glob("data/papers/*/feddyn-iclr2021.json")[0]
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/feddyn-iclr2021/fig2_fedsplit.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Test accuracy versus communication rounds for FedDyn and FedSplit on CIFAR-10 with IID data, under full participation (left) and 10% participation (right). FedDyn's blue curve climbs fastest and plateaus highest in both settings."
        },
        {
            "caption": "With all clients participating, FedDyn reaches roughly 85% accuracy within a few hundred rounds, while FedSplit's orange curve saturates noticeably lower, showing that the dynamic regularizer keeps client updates aligned even without participation noise.",
            "focus": [[0.0, 0.0, 0.5, 1.0]]
        },
        {
            "caption": "When only 10% of clients join each round, the blue FedDyn curve still leads. FedSplit with activated clients (orange) lags, and FedSplit with all clients (green) starts only after late averaging, converging last and lowest.",
            "focus": [[0.5, 0.0, 1.0, 1.0]]
        },
        {
            "caption": "The comparison is the point: FedDyn keeps a stable, high-accuracy trajectory in both participation regimes, while FedSplit's accuracy depends heavily on how much data is averaged each round."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", P)
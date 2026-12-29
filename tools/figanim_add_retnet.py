#!/usr/bin/env python3
"""Add figure_anim to retnet-arxiv2023.json (idempotent)."""
import glob
import json

p = glob.glob("data/papers/*/retnet-arxiv2023.json")[0]
with open(p) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/retnet-arxiv2023/retnet-dualform.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Retentive network expresses attention in two mathematically equivalent forms: a parallel form used during training and a recurrent form used at inference. Both compute the same outputs, but they pay different costs.",
        },
        {
            "caption": "Parallel representation (left): the input is projected into queries, keys, and values, then all positions are processed at once as one matrix computation. A decay pattern weights each pair of positions by their distance, and group normalization finishes the layer.",
            "focus": [[0.0, 0.0, 0.45, 1.0]],
        },
        {
            "caption": "Recurrent representation, state update (right): a running state vector summarizes all past tokens. Each step decays the old state by a fixed factor and blends in the contribution of the new key, producing the updated state that carries the whole history forward.",
            "focus": [[0.42, 0.0, 0.95, 0.5]],
        },
        {
            "caption": "Recurrent representation, output (right): the current input produces new query, key, and value vectors. The query retrieves from the summary state, the new key-value pair is added, and the result passes through group normalization to become the output.",
            "focus": [[0.55, 0.2, 1.0, 1.0]],
        },
        {
            "caption": "The dual form is the trick: train with the parallel form for full GPU utilization, then generate text with the recurrent form using constant memory and constant time per token, no growing key-value cache.",
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", p)
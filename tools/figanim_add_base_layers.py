import json

P = "data/papers/ml/base-layers-icml2021.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/base-layers-icml2021/fig1-overview.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "A BASE layer splits the sequence across two workers, each holding a copy of the shared layer plus its own expert module. Tokens are routed to experts, expert outputs are mixed back in, and tokens return to their original workers."
        },
        {
            "caption": "Each worker receives half of the sequence's hidden states, and a balanced-assignment rule sends tokens to experts so that every expert gets the same number of tokens, which is what keeps the workers from idling on each other.",
            "focus": [[0.08, 0.6, 0.97, 0.99]]
        },
        {
            "caption": "Each expert computes a transformation of the hidden states it received, while the shared part of the layer stays replicated on both workers.",
            "focus": [[0.02, 0.4, 0.97, 0.6]]
        },
        {
            "caption": "The expert output is gated and mixed back into the original hidden state of each token, a residual-style addition controlled by a learned scalar weight, so a token is updated even when its expert lives on the other worker.",
            "focus": [[0.02, 0.25, 0.97, 0.48]]
        },
        {
            "caption": "Tokens are then re-routed back to their original worker, so the layer's output layout matches the input layout and the next layer proceeds exactly as in a dense transformer.",
            "focus": [[0.02, 0.1, 0.97, 0.33]]
        },
        {
            "caption": "Because each worker only stores and computes one expert worth of extra parameters, model size grows by adding experts without growing per-GPU compute, and expert balancing is a simple assignment problem rather than a learned router.",
            "focus": [[0.33, 0.04, 0.64, 0.98]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
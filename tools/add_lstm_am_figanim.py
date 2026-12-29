import json

path = "data/papers/speech/lstm-am-interspeech2014.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/lstm-am-interspeech2014/fig1.png",
    "source": "LSTMP RNN architecture. A single memory block is shown for clarity.",
    "steps": [
        {
            "caption": "One LSTMP memory block: the acoustic frame $x_t$ flows left to right through gated multiplications into the cell, and the recurrent projection $r_{t-1}$ (blue) is recirculated over the block. Repeating this block is what the paper scales to $\\sim$300M parameters.",
            "focus": None,
        },
        {
            "caption": "The input side: the frame $x_t$ and the recurrent projection enter through the bottleneck map $g$, then the input gate (red dot, $i_t$) decides through $\\otimes$ how much of the new frame reaches the cell.",
            "focus": [[0.0, 0.28, 0.42, 0.80]],
        },
        {
            "caption": "At the core, the forget gate (green dot, $f_t$) modulates the previous cell state before the cell mixes in the new candidate; $c_t$ then carries the memory forward through the $h$ map.",
            "focus": [[0.3, 0.0, 0.62, 0.72]],
        },
        {
            "caption": "On the output side, the output gate (cyan dot, $o_t$) filters the cell state into $m_t$; the recurrent box turns it into the projection $r_t$, and only this projection — not the full cell — is emitted as $y_t$ and recirculated.",
            "focus": [[0.55, 0.28, 1.0, 0.80]],
        },
        {
            "caption": "The blue $r_{t-1}$ line is the LSTMP trick: the recurrent state is projected down and dropped back onto the gates, replacing the all-pairs connections of a deep LSTM — cutting parameters from $O(N^2)$ to $O(N)$ while keeping long-range context.",
            "focus": [[0.1, 0.0, 0.9, 0.35]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
import json

P = "data/papers/ml/blt-acl2025.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/blt-acl2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "BLT splits a byte stream into patches with small local transformers, runs the expensive computation on a short patch sequence, and decodes back to bytes: a Local Encoder groups bytes, a Latent Transformer predicts the next patch, and a Local Decoder restores byte-level predictions."
        },
        {
            "caption": "A small byte-level transformer (the Local Encoder) reads the raw byte stream and turns each byte into a representation, keeping this part cheap.",
            "focus": [[0.0, 0.60, 0.58, 0.82]]
        },
        {
            "caption": "The encoded bytes are grouped into patches by an entropy criterion: the plot at the bottom compares per-position entropy against a threshold, and bytes below it are merged, so easy regions become few patches and complex regions keep more.",
            "focus": [[0.0, 0.62, 0.58, 1.0]]
        },
        {
            "caption": "The short patch sequence is processed by the large Latent Transformer, which is where most of the model's compute goes; it predicts the next latent patch just as a normal language model predicts the next token.",
            "focus": [[0.08, 0.33, 0.56, 0.68]]
        },
        {
            "caption": "Predicted patch representations are unpatched back into a byte-level sequence by the second local module, which uses cross-attention to map latent patches back onto byte positions.",
            "focus": [[0.0, 0.14, 0.57, 0.56]]
        },
        {
            "caption": "Finally, a small byte-level transformer (the Local Decoder) makes the next-byte prediction over the reconstructed sequence, so generation still happens byte by byte while the heavy lifting stays at the patch level.",
            "focus": [[0.0, 0.0, 0.57, 0.18]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
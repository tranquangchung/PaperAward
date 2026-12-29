import glob, json

P = glob.glob("data/papers/*/kivi-icml2024.json")[0]
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/kivi-icml2024/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "KIVI compresses the key/value cache to roughly two bits per number so long-context inference fits in GPU memory. The prefill phase on the left fills the cache; the decoding phase on the right performs attention against this mixed-precision cache."
        },
        {
            "caption": "During prefill the whole prompt is processed at once. Keys are quantized channel by channel while values are quantized token by token, and the resulting low-precision tensors are stored in the KV cache.",
            "focus": [[0.0, 0.0, 0.45, 1.0]]
        },
        {
            "caption": "The legend distinguishes full-precision tensors from low-precision ones. Only a small window of the most recent entries is kept at full precision, which is what preserves generation quality.",
            "focus": [[0.3, 0.0, 0.56, 0.95]]
        },
        {
            "caption": "During decoding each new query is matched against the recent full-precision keys with an ordinary matrix multiply, while the quantized keys are handled by a grouped matrix product; the two partial outputs are concatenated.",
            "focus": [[0.56, 0.0, 1.0, 1.0]]
        },
        {
            "caption": "Mixing precision inside the cache — full precision for the newest tokens, two bits for the rest — lets KIVI cut peak memory and speed up generation dramatically while keeping accuracy nearly unchanged."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", P)
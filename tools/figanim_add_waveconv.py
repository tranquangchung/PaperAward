import json

P = "data/papers/vision/waveconv-eccv2024.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/waveconv-eccv2024/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "One WTConv block on a single channel: a direct $3\\times3$ convolution plus a two-level Haar wavelet path; the two results are summed into the output."
        },
        {
            "caption": "Input: one feature-map channel from the third inverted residual block of MobileNetV2, shown here as a bird image.",
            "focus": [[0.10, 0.02, 0.30, 0.35]]
        },
        {
            "caption": "Plain branch: a $3\\times3$ convolution is applied directly to the full-resolution channel, keeping its $3\\times3$ receptive field.",
            "focus": [[0.31, 0.02, 0.59, 0.35]],
            "arrows": [[0.305, 0.185, 0.39, 0.185]]
        },
        {
            "caption": "Wavelet branch: a first-level wavelet transform splits the channel into four sub-bands; the top-left keeps the coarse image, the others hold detail.",
            "focus": [[0.10, 0.415, 0.305, 0.74]],
            "arrows": [[0.20, 0.35, 0.20, 0.41]]
        },
        {
            "caption": "The same small $3\\times3$ kernels are now convolved inside each sub-band, at quarter spatial size — far fewer operations per pixel.",
            "focus": [[0.395, 0.41, 0.59, 0.74]]
        },
        {
            "caption": "Recursion: the coarse sub-band is decomposed again, convolved, and its own inverse transform feeds the first-level path back in.",
            "focus": [[0.09, 0.75, 0.545, 0.985]]
        },
        {
            "caption": "An inverse wavelet transform recombines the four convolved sub-bands into one full-size image.",
            "focus": [[0.595, 0.41, 0.88, 0.74]]
        },
        {
            "caption": "Takeaway: the wavelet path is added to the direct convolution, so tiny $3\\times3$ kernels still see large regions — a big receptive field at low cost."
        }
    ]
}

with open(P, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("written", len(d["figure_anim"]["steps"]), "steps")
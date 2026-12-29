#!/usr/bin/env python3
"""Add figure_anim to fftconv-iclr2014.json (idempotent)."""
import glob
import json

p = glob.glob("data/papers/*/fftconv-iclr2014.json")[0]
with open(p) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/fftconv-iclr2014/fft-algorithm.png",
    "source": "Illustration of the algorithm (Figure 1 of the paper)",
    "steps": [
        {
            "caption": "A convolution layer computed entirely in the Fourier domain: inputs and kernels are each transformed once, multiplied with an ordinary matrix product, then transformed back to images.",
        },
        {
            "caption": "Each small spatial kernel is first expanded by its Fourier transform into a bigger spectral cube. This is done once per kernel, not per image.",
            "focus": [[0.05, 0.1, 0.42, 0.52]],
        },
        {
            "caption": "Each input feature map is likewise transformed; the tree picture becomes a spectrum of concentric rings. Every frequency slice can then be processed independently.",
            "focus": [[0.0, 0.45, 0.42, 0.98]],
        },
        {
            "caption": "The heart of the trick: in the Fourier domain a convolution is just a pointwise combination, so multiplying every input spectrum by every kernel spectrum is a plain matrix multiplication, parallel across all frequencies.",
            "focus": [[0.40, 0.05, 0.80, 0.95]],
        },
        {
            "caption": "An inverse Fourier transform maps each product back to the spatial domain, producing the output feature maps.",
            "focus": [[0.58, 0.2, 1.0, 0.95]],
        },
        {
            "caption": "Why bother? The convolution cost stops growing with kernel size, because the expensive part is now one shared matrix product plus transforms whose cost depends only on the image size.",
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", p)
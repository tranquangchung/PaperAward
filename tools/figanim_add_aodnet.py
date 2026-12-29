import json

P = "data/papers/vision/aod-net-arxiv2017.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/aod-net-arxiv2017/fig4-network.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {
            "caption": "AOD-Net is an end-to-end dehazing network: a K-estimation module predicts the atmospheric scattering parameter from a hazy image, and a clean image generation module rebuilds the haze-free image from it, all inside one jointly trained model."
        },
        {
            "caption": "The hazy input image is fed to the K-estimation module, which predicts the medium transmission map, the grey image labeled K(x) at the top.",
            "focus": [[0.0, 0.02, 0.47, 0.5]]
        },
        {
            "caption": "The clean image generation module applies the atmospheric scattering model in reverse, computing $J(x) = K(x)I(x) - K(x) + b$ from the hazy image and the estimated K, producing the dehazed output on the right.",
            "focus": [[0.13, 0.42, 0.56, 0.95]]
        },
        {
            "caption": "A closer look at the K-estimation module: a dense stack of convolutions with growing kernels, 1x1, 3x3, then 5x5, then 7x7, interleaved with concatenation blocks, so each layer sees features at several scales.",
            "focus": [[0.56, 0.05, 1.0, 1.0]]
        },
        {
            "caption": "Curved skip connections carry early shallow features forward to the concatenation blocks (top arcs) and deep features back to the last concatenation (bottom arcs), ending in the 3x3 convolution that outputs K.",
            "focus": [[0.56, 0.0, 1.0, 0.35]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
import json

p = "data/papers/vision/scale-mae-iccv2023.json"
d = json.load(open(p))

d["figure_anim"] = {
    "figure": "assets/figs/scale-mae-iccv2023/framework.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Scale-MAE's full pipeline: a masked autoencoder whose decoder reconstructs the image in three stages - decoding, upsampling, and Laplacian-block reconstruction - supervised by dual-frequency losses against the high-resolution ground truth.",
        },
        {
            "caption": "Input: the ground truth image at 448px, .3m GSD, plus a resampled version at 224px, .7m GSD - the same scene at a coarser ground sample distance. This coarse/fine pairing is what makes the model learn scale-aware features.",
            "focus": [[0.0, 0.0, 0.15, 1.0]],
        },
        {
            "caption": "Patchify + Mask + MAE Encoder: the image is split into patches and masked, then encoded. Crucially, Ground Sample Distance Positional Encoding (GSDPE) scales the positional encodings to the physical area each patch covers, so the encoder knows the GSD of its input.",
            "focus": [[0.13, 0.0, 0.31, 1.0]],
        },
        {
            "caption": "Decoding stage 1 - Decoding: a Demask token restores the full token sequence and a short stack of transformer layers decodes it back to the small 14x14 token grid - deliberately smaller than MAE's decoder.",
            "focus": [[0.27, 0.05, 0.44, 1.0]],
        },
        {
            "caption": "Decoding stage 2 - Upsampling: deconvolution progressively grows the decoded feature map (28, then 56) toward the original resolution.",
            "focus": [[0.40, 0.05, 0.56, 1.0]],
        },
        {
            "caption": "Decoding stage 3 - Reconstruction: Laplacian Blocks (LB) refine the map at 224 and 448 resolution, splitting the output into low- and high-frequency feature maps.",
            "focus": [[0.54, 0.05, 0.73, 1.0]],
        },
        {
            "caption": "Training: the low-frequency output is matched to the ground truth low frequencies with an L2 loss, and the high-frequency output to ground truth high frequencies with an L1 loss - the L1 term makes edges and fine structure sharper - and the two are summed into the total loss.",
            "focus": [[0.72, 0.05, 1.0, 1.0]],
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
import json

P = "data/papers/vision/membrane-seg-neurips2012.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/membrane-seg-neurips2012/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The membrane segmentation pipeline: a blurry microscopy slice, a deep network that classifies each central pixel from its surrounding patch, a calibration stage, and the final probability image of neuron membranes."
        },
        {
            "caption": "On the left, a window of the original blurry image. For the target pixel marked in the middle, a square patch of width w is cut out around it; the value of w controls how much context the classifier sees. The patch is the only input the network gets.",
            "focus": [[0.0, 0.02, 0.19, 0.68]]
        },
        {
            "caption": "Near the bottom right of the image, a second patch is prepared by mirroring: pixels outside the volume are reflected so that patches at the border can still be extracted. This trick keeps the classifier consistent everywhere in the stack.",
            "focus": [[0.17, 0.35, 0.34, 0.95]]
        },
        {
            "caption": "The patch is fed to a deep neural network built from filters of different shapes and sizes, drawn as the blue icons: a single small filter, stacks of filters, three-dimensional blocks, elongated anisotropic filters, and sparse connections. These multi-scale, anisotropic filters capture membrane strands crossing the patch in any direction.",
            "focus": [[0.35, 0.0, 0.66, 0.46]]
        },
        {
            "caption": "The raw network output is passed through a calibration stage, shown as a concave curve. Because the network was trained on augmented and distorted windows, its scores are corrected so that they behave like proper probabilities on clean, undistorted data.",
            "focus": [[0.35, 0.48, 0.66, 0.98]]
        },
        {
            "caption": "The result on the right is a calibrated probability image: bright pixels are likely to lie on a membrane, dark pixels are not. Membrane strands appear as dark branches, and the trained network assigns a well-calibrated probability to every pixel of the whole stack.",
            "focus": [[0.67, 0.06, 0.99, 0.9]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
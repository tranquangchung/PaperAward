import json
P = "data/papers/vision/c3d-iccv2014.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/c3d-iccv2014/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "The C3D network at a glance: eight 3D convolution layers, five max-pooling layers, two fully connected layers, and a softmax output layer, all stacked left to right."},
        {"caption": "The front of the net: Conv1a with 64 feature maps slides a small 3D kernel over short video clips, and Pool1 shrinks the resulting volume spatially and temporally.", "focus": [[0.04, 0.0, 0.16, 1.0]]},
        {"caption": "Depth grows while channels widen: Conv2a expands to 128 maps, then the Conv3a and Conv3b pair carries 256 maps each, learning richer spatiotemporal patterns.", "focus": [[0.15, 0.0, 0.41, 1.0]]},
        {"caption": "The widest stages: four consecutive 512-channel convolution layers (Conv4a through Conv5b), separated by pooling, capture high-level motion and appearance features.", "focus": [[0.43, 0.0, 0.78, 1.0]]},
        {"caption": "The head of the net: after the last pooling layer, fc6 and fc7 project to 4096-unit vectors, and the softmax layer turns them into scores over action classes.", "focus": [[0.79, 0.0, 0.97, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
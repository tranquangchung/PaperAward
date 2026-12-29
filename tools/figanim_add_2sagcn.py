import json
P = "data/papers/vision/two-stream-adaptive-gcn-cvpr2019.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/two-stream-adaptive-gcn-cvpr2019/fig5.png",
    "source": "Figure 5 of the paper",
    "steps": [
        {
            "caption": "The overall architecture of the two-stream adaptive graph convolutional network. A single skeleton sequence of joints is fed into two parallel streams — one built on body links, one on joint locations — whose scores are added to give the final action prediction."
        },
        {
            "caption": "The top stream takes the same skeleton sequence but represents it as the connections between joints (the body-link graph). Each graph is processed by a graph convolutional network stack (the gray block), which models how body parts move relative to one another over time.",
            "focus": [[0.0, 0.0, 0.72, 0.45]]
        },
        {
            "caption": "The bottom stream instead uses the raw joint coordinates as scattered points (the joint-position graph), processed by its own stack of graph convolutional layers (the green block), capturing where each joint is in space rather than how the limbs are connected.",
            "focus": [[0.0, 0.5, 0.72, 1.0]]
        },
        {
            "caption": "Each stream outputs its own action scores (the small colored bars). The two score vectors are combined element-wise by addition, and the summed scores are passed to the final prediction module.",
            "focus": [[0.62, 0.2, 1.0, 0.85]]
        },
        {
            "caption": "Fusing a structure-based stream with an appearance-based stream lets the model benefit from both views of the skeleton, and both adaptive graph convolution stacks learn their graph topologies from data, which the paper shows is complementary across action categories."
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
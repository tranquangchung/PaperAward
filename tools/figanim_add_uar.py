import json
P = "data/papers/vision/understanding-action-recognition-iccv2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/understanding-action-recognition-iccv2013/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "This overview shows the annotation and evaluation pipeline: the top row lists the inputs from the puppet-model tracker, while the bottom row shows the richer pose-trajectory representation proposed in the paper, all built from the same classroom video frame of a person sweeping the floor."},
        {"caption": "The top row is the puppet-model annotation pipeline: panel (a) is the raw grayscale image, panel (b) is the puppet-model optical flow rendered as a colorful body-shaped flow field, panel (c) is the binary puppet mask isolating the person, and panel (d) shows the joint positions and relations estimated by the tracker, with a few sparse white dots and yellow arrows drawn over a black background.",
         "focus": [[0.0, 0.0, 1.0, 0.5]]},
        {"caption": "In the bottom row, the first panel visualizes the paper's pose-trajectory model applied to the whole scene: dense green flow vectors covering the background as well, revealing that the trajectory representation captures motion everywhere, not only on the person.",
         "focus": [[0.0, 0.52, 0.27, 1.0]]},
        {"caption": "The second bottom panel overlays the same dense green trajectory vectors on the original image, so the person's sweeping motion becomes readable in context: long consistent arrows follow the arms, legs and the paper being moved on the floor.",
         "focus": [[0.27, 0.52, 0.5, 1.0]]},
        {"caption": "The last two bottom panels show the corresponding pose mask and the joint-position visualization: a green blob-shaped silhouette of the moving figure on black, and the original frame with green arrows marking the tracked joints, together giving a compact pose description that feeds the action classifier.",
         "focus": [[0.5, 0.52, 1.0, 1.0]]},
        {"caption": "Read together, the figure contrasts a person-only puppet tracker (top) with the paper's scene-wide pose trajectories (bottom): by keeping dense, longer-range motion information and rendering it as masks and joint relations, the representation supplies far more discriminative cues for recognizing what the action is."}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
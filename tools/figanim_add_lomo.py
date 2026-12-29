import json

P = "data/papers/vision/lomo-person-reid-cvpr2015.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/lomo-person-reid-cvpr2015/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The local maximal occurrence pipeline for person re-identification, left to right: a pedestrian image, small sliding patches cut from it, color histograms for each patch, and one final feature vector assembled by taking the maximum of each histogram bin."
        },
        {
            "caption": "It starts from the original image of a person walking a dog. A small window of ten by ten pixels slides over the body with a step of five pixels, and each visited window is extracted as a patch. The colored rectangles drawn on the figure show where these overlapping windows land across the torso and legs.",
            "focus": [[0.12, 0.0, 0.44, 0.8]]
        },
        {
            "caption": "The collected image patches are stacked in a column. Each patch is a tiny crop of the pedestrian, so patches near the striped shirt capture that texture while patches near the shorts and background capture other regions. Working on many small patches is what makes the descriptor robust to alignment errors.",
            "focus": [[0.37, 0.05, 0.54, 0.72]]
        },
        {
            "caption": "For every patch a color histogram is computed, shown as one row of bars in three color channels. The histogram of a patch records how often each color appears inside that tiny region, discarding exact positions while keeping color distribution.",
            "focus": [[0.52, 0.05, 0.74, 0.78]]
        },
        {
            "caption": "Finally the histograms of all patches are combined by the maximum occurrence operation: for each bin the largest value across patches is kept. The result is a single compact descriptor in which each color is represented at its most prominent location, which is why this feature transfers well across cameras with different viewpoints.",
            "focus": [[0.7, 0.1, 0.99, 0.65]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
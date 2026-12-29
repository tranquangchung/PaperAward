import json

p = "data/papers/vision/improved-trajectories-iccv2013.json"
with open(p) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/improved-trajectories-iccv2013/fig1.png",
    "source": "First row: images of two consecutive frames overlaid; second row: optical flow [8] between the two frames; third row: optical flow after removing camera motion; last row: trajectories removed due to camera motion in white.",
    "steps": [
        {
            "caption": "Ramesh and Hebert's motivating figure, on two videos (left: a man walking in a forest; right: a man in mountains). Each column shows four rows that trace the pipeline: raw frames, raw optical flow, flow with camera motion removed, and the final trajectories. The point is that trajectories must describe motion of objects, not of the camera.",
            "focus": None,
        },
        {
            "caption": "Top two rows: two consecutive frames (first row) and the dense optical flow between them (second row), colored by direction. The flow is dominated by red - fast background motion - because the camera itself is moving; the person's own motion is a minority signal buried in camera motion.",
            "focus": [0.0, 0.0, 1.0, 0.5],
        },
        {
            "caption": "Third row: the same flow after estimating a homography and subtracting the camera motion. The red background wash is gone, leaving flow that follows the person's body - the trajectories now capture what the human does, which is what action recognition needs.",
            "focus": [0.0, 0.48, 1.0, 0.75],
        },
        {
            "caption": "Last row: the extracted trajectories. Green strands trace the moving person; white trajectories are ones removed as attributable to camera motion. Note how the cleaned trajectories hug the silhouette in the left clip, while in the right clip camera-induced strokes survive near the figure - a hint at the homography's limits when a moving person dominates the frame.",
            "focus": [0.0, 0.72, 1.0, 1.0],
        },
    ],
}

d["figure_anim"] = fa
with open(p, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
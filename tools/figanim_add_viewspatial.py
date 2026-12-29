import json
P = "data/papers/vision/viewspatial-bench-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/viewspatial-bench-eccv2026/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "How the ViewSpatial-Bench dataset is built: raw images flow through metadata creation, spatial relation extraction and quality control, and the result is a set of question-answer pairs that test spatial reasoning from both the camera's viewpoint and the person's viewpoint."},
        {"caption": "Data collection and processing starts from image corpora such as ScanNet and CoCo. Scenes are cleaned and prepared, with detection boxes and masks drawn on the samples so that objects and people can be referenced precisely.", "focus": [[0.02, 0.02, 0.25, 0.50]]},
        {"caption": "Metadata creation turns each scene into structured annotations, and an automatic filtration stage discards invalid data - corrupted or unusable records never reach the question-generation step.", "focus": [[0.26, 0.02, 0.44, 0.50]]},
        {"caption": "Spatial relation extraction is the heart of the pipeline. Object-object relations are written as directional tuples such as one object being above-left of another, while person-centered relations are expressed relative to the body (front-right) and relative to the camera (back-left), each partially manually annotated for accuracy.", "focus": [[0.45, 0.05, 0.86, 0.46]]},
        {"caption": "The dataset summary stage generates question-answer pairs from the extracted relations, then applies manual verification and filtering so every published item is checked by a human before joining the benchmark.", "focus": [[0.86, 0.02, 1.0, 0.46]]},
        {"caption": "The bottom row shows finished examples from the ScanNet source. A model standing at a desk gazing at a pillow must pick where the shelves are, and another must judge a chair's direction relative to a pillow - multiple-choice spatial questions with a single correct answer.", "focus": [[0.0, 0.53, 0.50, 1.0]]},
        {"caption": "From the CoCo source, questions switch perspective: a person in white clothes is located from the viewpoint of the man in red, and the facing direction of a player in black is judged relative to the viewer - the person-perspective tasks that existing benchmarks miss.", "focus": [[0.50, 0.53, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
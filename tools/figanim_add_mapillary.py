import json
P = "data/papers/vision/mapillary-vistas-iccv2017.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/mapillary-vistas-iccv2017/fig-6-qualitative.png",
    "source": "Figure 6 of the paper",
    "steps": [
        {"caption": "This overview shows four qualitative labeling examples from Mapillary Vistas: each row pairs a raw street-view photograph on the left with the same scene on the right, overlaid with color-coded semantic labels produced by the annotation pipeline across very different cities and weather conditions."},
        {"caption": "The top row is a snowy residential street: the left image is the raw photo, and the right overlay colors the walking pedestrians and roadside objects in red and magenta, showing how the label set covers fine-grained classes even under heavy snow and overcast light.",
         "focus": [[0.0, 0.0, 1.0, 0.25]]},
        {"caption": "The second row is a wide dusty plaza under a heavy sky: the overlay paints the ground surface, scattered crowds of people, vehicles and vegetation, illustrating consistent labeling of cluttered open spaces where the scene has little lane structure.",
         "focus": [[0.0, 0.25, 1.0, 0.5]]},
        {"caption": "The third row is a dusk city street with traffic: cars are labeled in blue, drivable road and lane markings in purple and green, and signs and poles in yellow, demonstrating the mapillary-relevant classes such as cars, roads and traffic infrastructure.",
         "focus": [[0.0, 0.5, 1.0, 0.75]]},
        {"caption": "The bottom row is a busy narrow urban street packed with pedestrians, vans and signage: dense small-person instances and overlapping vehicles are labeled instance-aware, which is what makes the dataset usable for training panoptic and instance segmentation models.",
         "focus": [[0.0, 0.75, 1.0, 1.0]]},
        {"caption": "Together the rows show why the dataset is hard and useful: labels stay consistent across snow, dust, dusk and dense city traffic, spanning both driving-relevant infrastructure and fine-grained everyday classes, so models trained on it generalize far beyond clean benchmark streets."}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
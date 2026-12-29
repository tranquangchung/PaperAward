import json

P = "data/papers/vision/stip-iccv2003.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/stip-iccv2003/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "The paper detects spatio-temporal interest points in video: on the left a frame of a football sequence with a player heading the ball, on the right the sequence treated as a three-dimensional block of images stacked through time, with the strongest interest point marked."},
        {"caption": "Start from the raw video. Here a football clip shows a player jumping to head the ball while others watch.", "focus": [[0.0, 0.0, 0.42, 1.0]]},
        {"caption": "Unravel the sequence into space and time: every frame becomes one layer of a solid block, so the scene occupies two spatial directions and the video adds a third direction for time.", "focus": [[0.46, 0.0, 1.0, 1.0]]},
        {"caption": "Inside this block, moving structures leave bright trails instead of staying still. The detector scores every little neighbourhood for such concentrated activity and the black circle marks the winning spot in this sequence.", "focus": [[0.58, 0.35, 0.82, 0.8]]},
        {"caption": "The chosen point sits exactly where the heading player moves, at the moment his head meets the ball, so this single marker summarises a localized event in space and time that later steps can cluster and match against action models.", "focus": [[0.5, 0.2, 0.9, 0.9]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
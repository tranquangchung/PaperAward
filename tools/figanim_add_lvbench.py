import json

p = "data/papers/vision/lvbench-iccv2025.json"
with open(p) as f:
    d = json.load(f)

fa = {
    "figure": "assets/figs/lvbench-iccv2025/fig4-frames.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {"caption": "How many frames does a video model really need? Accuracy climbs steadily as sampling gets denser, from a single frame to real-time 1 FPS."},
        {"caption": "Three models compared across frame budgets: Seed1.5-VL, Gemini-2.5-Pro, and Qwen2.5-VL-72B.",
         "focus": [[0.07, 0.05, 0.30, 0.19]]},
        {"caption": "With 0 or 1 frame all three sit near 28 percent — almost nothing survives such sparse sampling of an hour-long video.",
         "focus": [[0.08, 0.66, 0.32, 0.88]]},
        {"caption": "Climbing to 4 or 8 frames keeps every curve rising — the strongest model pulls clearly ahead of the pack.",
         "focus": [[0.37, 0.50, 0.66, 0.78]]},
        {"caption": "Even 50 fixed frames stall far below real-time sampling; the best curve is still only near 50 percent.",
         "focus": [[0.70, 0.36, 0.83, 0.68]]},
        {"caption": "Takeaway: dense 1 FPS sampling wins — the top model reaches 67.4 percent, still far below the 94.4 humans achieve.",
         "focus": [[0.86, 0.08, 0.985, 0.56]]},
    ],
}

d["figure_anim"] = fa
with open(p, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("added figure_anim with", len(fa["steps"]), "steps")
import json

path = "data/papers/ml/pangu-weather-nature2023.json"
with open(path) as f:
    d = json.load(f)

assert d.get("figure_anim") is None, "figure_anim already set"

d["figure_anim"] = {
    "figure": "assets/figs/pangu-weather-nature2023/fig1.jpg",
    "source": "a, 3DEST architecture. Based on the standard encoder–decoder design of vision transformers, we adjusted the shifted-window mechanism19 and applied an Earth-specific positional bias. b, Hierarchical temporal aggregation. Once given a lead time, we used a greedy algorithm to perform forecasting with as few steps as possible. We use FM1, FM3, FM6 and FM24 to indicate the forecast models with lead times being 1 h, 3 h, 6 h or 24 h, respectively. A0 is the input weather state and Aˆt denotes the predicted weather state at time t (in hours).",
    "steps": [
        {
            "caption": "Figure 1 walks through Pangu-Weather's design: **a**, the 3DEST network that maps an input weather state to a forecast, and **b**, the hierarchical temporal aggregation that chains small lead-time models into a long-range forecast.",
            "focus": None,
        },
        {
            "caption": "In panel **a**, raw weather states enter as global 2D fields: upper-air variables (13 × 1,440 × 721 × 5, e.g. wind speed at several pressure levels) and surface variables (1,440 × 721 × 4). A 4 × 4 patch embedding converts each field into a stack of token images, the same idea as ViT patchification, extended to the Earth's sphere.",
            "focus": [[0.0, 0.0, 0.28, 0.56]],
        },
        {
            "caption": "The embedded tokens are merged and fed through the 3D Earth-specific transformer: an **Encoder** of Layers 1–2 (down-sampling between them) and a **Decoder** of Layers 3–4 (up-sampling back), with $C = 192$ channels. Layers 1 and 4 run $8 \\times 360 \\times 181 \\times C$; Layers 2 and 3 run $8 \\times 180 \\times 91 \\times 2C$ on the coarser grid. After the decoder, a Split sends surface variables to their own 4 × 4 patch recovery branch.",
            "focus": [[0.28, 0.0, 1.0, 0.56]],
        },
        {
            "caption": "Panel **b** shows how long forecasts are assembled. Instead of one model per hour, four models are trained: **FM24**, **FM6**, **FM3** and **FM1**, each predicting 24, 6, 3 or 1 hours ahead. The dashed lines say which model supplies each prediction step.",
            "focus": [[0.13, 0.58, 0.86, 0.77]],
        },
        {
            "caption": "For a 56 h forecast the greedy scheduler uses as few model calls as possible: $\\hat{A}_{24}$ comes from FM24 applied to the input reanalysis $A_0$, $\\hat{A}_{48}$ from FM24 on $\\hat{A}_{24}$, $\\hat{A}_{54}$ from FM6, and $\\hat{A}_{56}$ from FM3 — here just four calls instead of 56 single-step runs, which is what makes medium-range forecasting at this accuracy affordable.",
            "focus": [[0.05, 0.76, 1.0, 1.0]],
        },
    ],
}

with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

print("written")
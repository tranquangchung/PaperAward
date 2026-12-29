#!/usr/bin/env python3
"""Split 3dgs's single results_table into results_tables (one per key experiment).
Table numbers from the vetted 'experiments' prose; captions verified against the arXiv HTML (Tables 1-3)."""
import json

PATH = "data/papers/vision/3dgs-siggraph2023.json"

TABLES = [
    {
        "caption": "Averages over the nine Mip-NeRF360 test scenes (A6000 GPU): near-Mip-NeRF360 quality at 134 fps instead of 0.06 - a 41-minute training run replaces 48 hours.",
        "columns": ["Method", "PSNR", "SSIM", "Train", "FPS"],
        "rows": [
            ["Plenoxels", "23.08", "0.626", "25m49s", "6.79"],
            ["InstantNGP-Base", "25.30", "0.671", "5m37s", "11.7"],
            ["InstantNGP-Big", "25.59", "0.699", "7m30s", "9.43"],
            ["Mip-NeRF360", "27.69", "0.792", "48h", "0.06"],
            ["Ours-7K", "25.60", "0.770", "6m25s", "160"],
            ["Ours-30K", "27.21", "0.815", "41m33s", "134"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "The other two real-scene benchmarks: clearly better on Tanks&Temples, and edging ahead on Deep Blending - one hyperparameter configuration everywhere.",
        "columns": ["Dataset (scenes)", "Ours-30K PSNR", "Best prior PSNR"],
        "rows": [
            ["Tanks&Temples (Truck, Train)", "23.14", "22.22"],
            ["Deep Blending (Playroom, DrJohnson)", "29.41", "29.40"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "Synthetic NeRF (eight Blender scenes, average PSNR, two SH degrees to match baselines): 3DGS leads from a 100K-point random init, the setting where point-based methods usually struggle most.",
        "columns": ["Method", "PSNR"],
        "rows": [
            ["Plenoxels", "31.76"],
            ["Mip-NeRF", "33.09"],
            ["InstantNGP-Base", "33.18"],
            ["Point-NeRF", "33.30"],
            ["Ours-30K", "33.32"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Ablation (PSNR averaged over three scenes): every mechanism matters, and exact sorted alpha-blending is load-bearing - a bandwidth-limited renderer collapses quality to 19.19.",
        "columns": ["Variant", "PSNR"],
        "rows": [
            ["Bandwidth-limited renderer", "19.19"],
            ["Random init instead of SfM points", "20.42"],
            ["No densification/splitting", "23.90"],
            ["Isotropic Gaussians", "25.23"],
            ["No spherical harmonics", "25.35"],
            ["No clone operation", "25.91"],
            ["Full method (30K iterations)", "26.05"],
        ],
        "source": "Table 3 of the paper",
    },
]

with open(PATH) as f:
    d = json.load(f)
assert d.get("results_table"), "results_table already replaced - race with another worker?"

d["results_tables"] = TABLES
del d["results_table"]

with open(PATH, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"{PATH}: results_tables x{len(TABLES)}")
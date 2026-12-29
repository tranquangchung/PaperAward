#!/usr/bin/env python3
"""mae: split results_table into results_tables per key experiment (Tables 1-6)."""
import json

P = "data/papers/vision/mae-cvpr2022.json"
d = json.load(open(P))
assert d.get("results_table"), "no single table found (already converted?)"

TABLES = [
    {
        "caption": "ImageNet-1K end-to-end fine-tuning, top-1 % (single 224-crop unless noted); the margin over from-scratch grows with capacity.",
        "columns": ["Backbone", "MAE", "From-scratch", "MoCo v3", "BEiT", "DINO"],
        "rows": [
            ["ViT-B/16", "83.6", "82.3", "83.2", "83.2", "82.8"],
            ["ViT-L/16", "85.9", "82.6", "84.1", "85.2", "-"],
            ["ViT-H/14", "86.9 (87.8 at 448)", "-", "-", "-", "-"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "COCO detection and instance segmentation, ViT Mask R-CNN + FPN, AP (B / L backbones).",
        "columns": ["Metric", "MAE", "Supervised", "MoCo v3", "BEiT"],
        "rows": [
            ["Box AP", "50.3 / 53.3", "47.9 / 49.3", "47.9 / 49.3", "49.8 / 53.3"],
            ["Mask AP", "44.9 / 47.2", "42.9 / 43.9", "42.7 / 44.0", "44.4 / 47.1"],
        ],
        "source": "Table 4 of the paper",
    },
    {
        "caption": "ADE20K semantic segmentation, UperNet, mIoU (B / L backbones); ViT-L MAE beats billion-image supervised pre-training.",
        "columns": ["Backbone", "MAE", "Supervised", "MoCo v3", "BEiT"],
        "rows": [
            ["ViT-B/16", "48.1", "47.4", "47.3", "47.1"],
            ["ViT-L/16", "53.6", "49.9", "49.1", "53.3"],
        ],
        "source": "Table 5 of the paper",
    },
    {
        "caption": "Design ablations, ViT-L/16, 800 epochs: a deep-but-light decoder and random 75% masking drive linear-probe accuracy.",
        "columns": ["Ablation", "Fine-tune", "Linear probe"],
        "rows": [
            ["Decoder depth: 1 block", "84.8", "65.5"],
            ["Decoder depth: 8 blocks (default)", "84.9", "73.5"],
            ["Decoder width: 128-d", "84.9", "69.1"],
            ["Mask token in encoder (3.3x FLOPs)", "84.2", "59.6"],
            ["No mask token in encoder (default)", "84.9", "73.5"],
            ["Target: normalized pixels", "85.4", "73.9"],
            ["Target: dVAE tokens", "85.3", "71.6"],
            ["Augmentation: none", "84.0", "65.7"],
            ["Augmentation: rand-resized-crop (default)", "84.9", "73.5"],
            ["Masking: block 75%", "82.8", "63.9"],
            ["Masking: random 75% (default)", "84.9", "73.5"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "Pre-training efficiency, 800 epochs on 128 TPU-v3 cores: removing encoder mask tokens and using a tiny decoder.",
        "columns": ["Setup", "Hours", "Speedup"],
        "rows": [
            ["ViT-L, mask tokens in encoder", "42.4", "1.0x"],
            ["ViT-L, MAE", "15.4", "2.8x"],
            ["ViT-L, MAE + 1-block decoder", "11.6", "3.7x"],
            ["ViT-H, mask tokens (extrapolated)", "119.6", "1.0x"],
            ["ViT-H, MAE", "34.5", "3.5x"],
            ["ViT-H, MAE + 1-block decoder", "29.3", "4.1x"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Classification transfer from IN1K-only pre-training vs previous best (which used far more data).",
        "columns": ["Dataset", "MAE (ViT-B to ViT-H@448)", "Previous best"],
        "rows": [
            ["iNaturalist 2017/18/19", "70.5/75.4/80.5 to 83.4/86.8/88.3", "75.4/81.2/84.1"],
            ["Places205", "63.9-66.8", "66.0 (1B pre-training images)"],
            ["Places365", "57.9-60.3", "58.0 (3.5B pre-training images)"],
        ],
        "source": "Table 6 of the paper",
    },
]

d["results_tables"] = TABLES
del d["results_table"]
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print(f"{P}: results_tables x{len(TABLES)}")
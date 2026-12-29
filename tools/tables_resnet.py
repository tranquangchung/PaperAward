#!/usr/bin/env python3
"""Split resnet's single results_table into results_tables (one per key experiment).
Numbers come from the paper's Tables 2-8, already vetted in the 'experiments' prose."""
import json

PATH = "data/papers/vision/resnet-cvpr2016.json"

TABLES = [
    {
        "caption": "ImageNet top-1 error (%), 10-crop testing: the 34-layer plain net degrades below the 18-layer one; residual learning reverses this (option A shortcuts add zero parameters).",
        "columns": ["Model", "Top-1 err %"],
        "rows": [
            ["plain-18", "27.94"],
            ["plain-34", "28.54"],
            ["ResNet-18", "27.88"],
            ["ResNet-34 (option A, zero-padding)", "25.03"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "ImageNet single-model comparison, 10-crop testing (top-1 / top-5 %).",
        "columns": ["Model", "Top-1 err", "Top-5 err"],
        "rows": [
            ["VGG-16 (our re-run)", "28.07", "9.33"],
            ["PReLU-net", "24.27", "7.38"],
            ["plain-34", "28.54", "10.02"],
            ["ResNet-34 (A)", "25.03", "7.76"],
            ["ResNet-34 (B)", "24.52", "7.46"],
            ["ResNet-34 (C)", "24.19", "7.40"],
            ["ResNet-50", "22.85", "6.71"],
            ["ResNet-101", "21.75", "6.05"],
            ["ResNet-152", "21.43", "5.71"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "Best single-model ImageNet results, fully-convolutional with multi-scale dense testing {224...640} (top-1 / top-5 %): ResNet-152 is the deepest network on ImageNet at the time, at lower complexity than VGG nets.",
        "columns": ["Model", "Top-1 err", "Top-5 err"],
        "rows": [
            ["VGG (v5)", "24.4", "7.1"],
            ["PReLU-net", "21.59", "5.71"],
            ["BN-inception", "21.99", "5.81"],
            ["ResNet-34 (B)", "21.84", "5.71"],
            ["ResNet-34 (C)", "21.53", "5.60"],
            ["ResNet-50", "20.74", "5.25"],
            ["ResNet-101", "19.87", "4.60"],
            ["ResNet-152", "19.38", "4.49"],
        ],
        "source": "Table 4 of the paper",
    },
    {
        "caption": "ILSVRC 2015 classification winner: ResNet ensemble (6 models of different depth, two 152-layer at submission) vs the 2014 runners-up, test-set top-5 error %.",
        "columns": ["Ensemble", "Top-5 err %"],
        "rows": [
            ["VGG (ILSVRC'14)", "7.32"],
            ["GoogLeNet", "6.66"],
            ["PReLU-net", "4.94"],
            ["BN-inception", "4.82"],
            ["ResNet (6 models)", "3.57"],
        ],
        "source": "Table 5 of the paper",
    },
    {
        "caption": "CIFAR-10 test error (%), 6n-layer ResNets (filters {16,32,64}, 2 GPUs, batch 128): ResNet-110 needed an LR warm-up to converge at all; ResNet-1202 trains without difficulty but overfits on this small dataset.",
        "columns": ["Model", "Test err %"],
        "rows": [
            ["Maxout", "9.38"],
            ["NIN", "8.81"],
            ["FitNet", "8.39"],
            ["Highway", "7.54"],
            ["ResNet-110 (1.7M params)", "6.43"],
            ["ResNet-1202 (19.4M params)", "7.93"],
        ],
        "source": "Table 6 of the paper",
    },
    {
        "caption": "PASCAL VOC object detection with Faster R-CNN, swapping VGG-16 for ResNet-101 (test mAP): features alone drive the gain.",
        "columns": ["Benchmark", "VGG-16", "ResNet-101"],
        "rows": [
            ["VOC 2007 test", "73.2", "76.4"],
            ["VOC 2012 test", "70.4", "73.8"],
        ],
        "source": "Table 7 of the paper",
    },
    {
        "caption": "MS COCO detection (Faster R-CNN, val mAP): +6.0 absolute / 28% relative from swapping the backbone alone; best single model on test-dev 55.7/34.9 and ensemble 59.0/37.4 won 1st place in COCO 2015 detection.",
        "columns": ["Metric (val)", "VGG-16", "ResNet-101"],
        "rows": [
            ["mAP@[.5]", "41.5", "48.4"],
            ["mAP@[.5,.95]", "21.2", "27.2"],
        ],
        "source": "Table 8 of the paper",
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
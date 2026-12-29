import json

path = "data/papers/vision/ovseg-arxiv2021.json"
s = open(path).read()

assert s.count('"figure_anim"') == 0, "figure_anim already present"

anim = {
    "figure": "assets/figs/ovseg-arxiv2021/fig1-overview.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "OVSeg's two-stage framework: a proposal generator draws binary masks from the image, then CLIP compares each cropped mask against prompted class names to build the segmentation map.",
            "focus": []
        },
        {
            "caption": "Stage 1: a proposal generator trained on seen classes predicts a set of class-agnostic binary masks for the input image.",
            "focus": [[0.01, 0.37, 0.45, 0.80]]
        },
        {
            "caption": "These masks are class-agnostic: they isolate object regions without naming categories, and transfer to new datasets.",
            "focus": [[0.295, 0.375, 0.45, 0.805]]
        },
        {
            "caption": "At node M, each binary mask is combined with the input image to crop out a single foreground region.",
            "focus": [[0.01, 0.42, 0.14, 0.71], [0.295, 0.375, 0.505, 0.805]]
        },
        {
            "caption": "The crop passes through CLIP's image encoder, producing an embedding for every masked region.",
            "focus": [[0.505, 0.37, 0.665, 0.72]]
        },
        {
            "caption": "In parallel, each class name fills the template 'A photo of [CLASS]' and the text encoder turns it into a class embedding.",
            "focus": [[0.175, 0.0, 0.76, 0.345]]
        },
        {
            "caption": "Node G collects all per-class matches for one region into a single prediction set.",
            "focus": [[0.685, 0.47, 0.825, 0.70]]
        },
        {
            "caption": "Node G assembles the final segmentation map; the two-stage design scores 37.7 hIoU zero-shot on COCO Stuff, far above direct fusion of FCN and CLIP.",
            "focus": [[0.77, 0.40, 0.985, 0.78]]
        }
    ]
}

i = s.rstrip().rfind("}")
assert i != -1
body = ",\n \"figure_anim\": " + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
s2 = s[:i] + body + s[i:]
open(path, "w").write(s2)

d = json.load(open(path))
assert "figure_anim" in d
assert len(d["figure_anim"]["steps"]) == 8
print("inserted OK")
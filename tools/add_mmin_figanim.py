import json

path = "data/papers/nlp/mmin-acl2021.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/mmin-acl2021/fig2_framework.png",
    "source": "Illustration of the Missing Modality Imagination Network (MMIN) framework. (a) MMIN at the training stage (taking the visual modality missing condition as example). MMIN is trained with all six possible missing modality conditions (Table 1). (b) Modality Encoder Network. The modality encoder network is pretrained in the multimodal emotion recognition task on the full-modality data and then it is updated during the MMIN training as shown in the orange colored block in MMIN. The pretrained modality encoder network (gray colored block in MMIN) is similar to the modality encoder network, and the only difference is that it is fixed during training. (c) Missing Modality Imagination Network (MMIN) at the inference stage (taking the visual modality missing condition as an example). MMIN can inference under different missing modality conditions.",
    "steps": [
        {"caption": "The MMIN framework in one view. Panel (a) trains the model: the available modality ($x^a$) goes through a Modality Encoder Network, and paired Forward and Backward Imagination Modules translate between the existing and missing modalities. Panel (b) shows the underlying Modality Encoder Network (three per-modality encoders concatenated), and panel (c) shows inference, where imagination replaces whatever modality is missing.", "focus": None},
        {"caption": "Training stage, panel (a): with the visual modality missing, the encoder turns $x^a$ into embedding $h$. The Forward Imagination Module (blue dashed box) maps $h$ toward the missing modality's representation space, producing imagined embedding $h'$; the Backward Imagination Module (orange dashed box) maps back, producing $h''$ supervised through $\\mathcal{L}_{backward}$. The imagination layers $l_1 \\ldots l_B$ are shared across steps.", "focus": [[0.14, 0.0, 0.70, 0.58]]},
        {"caption": "The two imagination modules in detail. The Forward module walks the embedding through imagination layers $l_1, l_2, \\ldots, l_B$ with residual additions (the circle-plus symbols), and its intermediate states feed the Joint Representation $[c_1, c_2, \\ldots, c_B]$ that goes to the classifier under $\\mathcal{L}_{cls}$. The Backward module runs the same layers in reverse order, $l_B, \\ldots, l_1$, closing the cycle between modalities.", "focus": [[0.34, 0.14, 0.70, 0.58]]},
        {"caption": "The frozen half of training: a Pretrained Modality Encoder Network (gray, fixed during MMIN training) encodes the full sample $(x_{miss}^a, x^v, x_{miss}^t)$ into $\\hat{h}$, and the target $\\mathcal{L}_{forward}$ pulls the imagined embedding $h'$ toward $\\hat{h}$. The orange encoder in panel (a), by contrast, keeps updating.", "focus": [[0.68, 0.05, 1.0, 0.55]]},
        {"caption": "Panel (b): the Modality Encoder Network is three parallel encoders — A-, V-, and L-Encoder for the audio, visual, and textual modalities — whose embeddings $h^a, h^v, h^t$ are concatenated into $h$ for the Classifier. It is first pretrained on full-modality data, then reused inside MMIN.", "focus": [[0.03, 0.55, 0.45, 1.0]]},
        {"caption": "Panel (c): at inference with the visual modality missing, the encoder produces $h$ from what remains, the Forward Imagination Module alone imagines the joint representation $[c_1, c_2, \\ldots, c_B]$, and the classifier outputs the emotion category. The Backward module is a training-time device and is not used here.", "focus": [[0.44, 0.55, 1.0, 1.0]]},
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
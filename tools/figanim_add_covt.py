import json

P = "data/papers/vision/covt-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/covt-eccv2026/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "COVT training pipeline: a vision-language model answers a question while interleaving continuous visual thinking tokens that are supervised by dense perception targets."
        },
        {
            "caption": "The model starts from a plain question about the image - here, asked of a felt doll scene - with no chain-of-thought text provided yet.",
            "focus": [[0.0, 0.08, 0.16, 0.82]]
        },
        {
            "caption": "Inside the visual thinking region, four supervision branches run in parallel: segmentation masks via a SAM encoder-decoder, depth via a DepthAny encoder, edges via a PIDINet encoder, and DINO patch features.",
            "focus": [[0.16, 0.0, 0.80, 0.86]]
        },
        {
            "caption": "Each branch predicts its target from the hidden states, and the losses - focal plus dice plus cross-entropy for masks, and regression plus cross-entropy terms for depth and edges - train both the decoders and the token projections.",
            "focus": [[0.21, 0.03, 0.66, 0.70]]
        },
        {
            "caption": "Along the bottom, projection layers map image regions to compact continuous tokens placed inside the model's thinking segment, so the reasoning happens in a continuous visual space rather than only in words.",
            "focus": [[0.16, 0.60, 0.80, 1.0]]
        },
        {
            "caption": "Finally the answering stage produces the text response, supervised by cross-entropy on the reference answer, so the model can describe fine-grained visual detail that text-only reasoning would miss.",
            "focus": [[0.79, 0.0, 1.0, 0.90]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
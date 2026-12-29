import json

P = "data/papers/nlp/ptuning-acl2022.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ptuning-acl2022/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Two prompt-based training setups for frozen pre-trained language models, side by side. Blue blocks are embeddings from the frozen model; orange blocks are trainable prompt embeddings optimized end-to-end. Left: input-level prompting for huge models. Right: P-tuning v2, which puts continuous prompts into every transformer layer."
        },
        {
            "caption": "Panel (a), Lester et al. and P-tuning: the input sentence sits in front of a masked token, and a run of trainable orange prompt embeddings is appended after the input. Only these prompts (and an optional prompt encoder above them) are optimized; the transformer stack and the verbalizer with the language-model head stay frozen.",
            "focus": [[0.0, 0.03, 0.48, 0.75]]
        },
        {
            "caption": "Close-up of the left panel's optimization loop: gradients flow only into the orange prompt-embedding blocks at the input end. With a 10-billion-parameter model this works, but all tunable capacity lives in a single layer.",
            "focus": [[0.2, 0.03, 0.5, 0.45]]
        },
        {
            "caption": "Panel (b), P-tuning v2: the same idea for smaller and medium models across many task types. Continuous prompt vectors are prepended to the input of every transformer layer — layer 1, layer 2, through layer N — while the token embeddings and the frozen transformer stay shared. An optional reparameterization network can generate these prompts.",
            "focus": [[0.5, 0.03, 1.0, 0.75]]
        },
        {
            "caption": "Instead of a verbalizer, the right panel reads a class label through a linear head on top of the final layer, and the deep prompt stack gives every layer trainable capacity — this is what lets P-tuning v2 match full fine-tuning on sequence tagging and natural-language-inference tasks.",
            "focus": [[0.55, 0.15, 1.0, 0.75]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
#!/usr/bin/env python3
"""Replace broken paper_figures in megatron-lm-arxiv2019.json with clean 7-entry list.

The existing 5 entries (written by another worker) are broken:
  - file paths are bare filenames ("fig3.png"), not repo-root-relative
  - Figure 7 has invalid section "story"
  - captions keep raw PDF ligatures (confinu, efficiency...) and line-break hyphens
  - Figure 2 (architecture) and Figure 6 (perplexity) missing
Guards below refuse to run if the list changed since inspection.
"""
import json
import os

PAPER = "data/papers/nlp/megatron-lm-arxiv2019.json"
PREFIX = "assets/figs/megatron-lm-arxiv2019/"

PF = [
    {
        "file": PREFIX + "fig1.png",
        "label": "Figure 1",
        "section": "results",
        "what_to_see": "Throughput in PFLOPS versus GPU count on a log-log scale: blue model-parallel points up to 8 GPUs, green model+data points up to 512, both tracking the dashed linear reference.",
        "caption": "Figure 1. Model (blue) and model+data (green) parallel FLOPS as a function of number of GPUs. Model parallel (blue): up to 8-way model parallel weak scaling with approximately 1 billion parameters per GPU (e.g. 2 billion for 2 GPUs and 4 billion for 4 GPUs). Model+data parallel (green): similar configuration as model parallel combined with 64-way data parallel.",
    },
    {
        "file": PREFIX + "fig2.png",
        "label": "Figure 2",
        "section": "method",
        "what_to_see": "A single Transformer layer repeated x L: blue background, attention and MLP sub-blocks, purple fully connected matrices, residual add arrows, Layer Norms, input embeddings at bottom and output/loss head at top.",
        "caption": "Figure 2. Transformer Architecture. Purple blocks correspond to fully connected layers. Each blue block represents a single transformer layer that is replicated N times.",
    },
    {
        "file": PREFIX + "fig3.png",
        "label": "Figure 3",
        "section": "method",
        "what_to_see": "Each block splits its weight matrix along one axis across two GPUs: $f$/$g$ operator pairs handle the all-reduces while GeLU and per-head softmax stay inside one GPU.",
        "caption": "Figure 3. Blocks of Transformer with Model Parallelism. $f$ and $g$ are conjugate. $f$ is an identity operator in the forward pass and all reduce in the backward pass while $g$ is an all reduce in the forward pass and identity in the backward pass.",
    },
    {
        "file": PREFIX + "fig4.png",
        "label": "Figure 4",
        "section": "method",
        "what_to_see": "One transformer layer split into two model-parallel halves joined by sum circles; each half contributes two all-reduces over forward and backward, four operations total.",
        "caption": "Figure 4. Communication operations in a transformer layer. There are 4 total communication operations in the forward and backward pass of a single model parallel transformer layer.",
    },
    {
        "file": PREFIX + "fig5.png",
        "label": "Figure 5",
        "section": "results",
        "what_to_see": "Weak-scaling efficiency bars: model parallel falls from 100% to 77% between 1 and 8 GPUs, while model+data parallel stays at 96% to 74% up to 512 GPUs.",
        "caption": "Figure 5. Model and model + data parallel weak scaling efficiency as a function of the number of GPUs.",
    },
    {
        "file": PREFIX + "fig6.png",
        "label": "Figure 6",
        "section": "results",
        "what_to_see": "Validation perplexity versus iterations for 355M, 2.5B and 8.3B GPT-2 models: larger models converge faster and end lower, with 8.3B flattening near 9 by 300k iterations.",
        "caption": "Figure 6. Validation set perplexity. All language models are trained for 300k iterations. Larger language models converge noticeably faster and converge to lower validation perplexities than their smaller counterparts.",
    },
    {
        "file": PREFIX + "fig7.png",
        "label": "Figure 7",
        "section": "results",
        "what_to_see": "Left: original versus rearranged layer wiring. Right: 752M BERT with the original architecture spikes to loss 8 near 220k iterations while the rearranged version trains smoothly.",
        "caption": "Figure 7. Training loss for BERT model using the original architecture (a) and the rearranged architecture (b). Left figure shows the training loss for 336M and 752M BERT model. While the original architecture performs well on the 336M model, the modifications in (b) enable stable training with lower training loss.",
    },
]

raw = open(PAPER, encoding="utf-8").read()
data = json.loads(raw)
old = data.get("paper_figures")
expect_labels = ["Figure 3", "Figure 4", "Figure 1", "Figure 5", "Figure 7"]
assert isinstance(old, list) and [e.get("label") for e in old] == expect_labels, (
    "paper_figures changed since inspection - re-inspect, refusing to overwrite")
for e in PF:
    assert os.path.isfile(e["file"]), "missing asset: " + e["file"]
    assert e["section"] in ("idea", "method", "results"), e["label"]
    n = len(e["what_to_see"].split())
    assert n <= 35, f"{e['label']} what_to_see is {n} words"
    assert e["caption"].startswith("Figure "), e["label"]

key_idx = raw.find('"paper_figures"')
assert key_idx != -1, "paper_figures key not found"
colon = raw.find(":", key_idx)
start = colon + 1
while raw[start] in " \t\n\r":
    start += 1
dec = json.JSONDecoder()
_, val_end = dec.raw_decode(raw, start)
out = raw[:start] + json.dumps(PF, ensure_ascii=False, indent=2) + raw[val_end:]
json.loads(out)
open(PAPER, "w", encoding="utf-8").write(out)
print("OK: replaced", len(old), "broken entries with", len(PF), "paper_figures entries")
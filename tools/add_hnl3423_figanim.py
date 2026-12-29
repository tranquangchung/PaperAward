import json

P = "data/papers/nlp/hnl3423.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/hnl3423/fig1_architecture.png", fig["file"]

steps = [
    {
        "caption": "The full multi-grained attention network: aspect tokens on the left and context tokens on the right are embedded, contextualized by RNNs, aligned through an M\u00d7N alignment matrix, and combined in the attention layer; the leftmost attention pair also feeds a dashed Aspect Alignment Loss path.",
        "focus": None,
    },
    {
        "caption": "Input Embedding: aspect words w_i1 ... w_iM (orange stacks) and context words w_1 ... w_N (red stacks) are turned into embedding vectors.",
        "focus": [[0.315, 0.770, 0.860, 0.970]],
    },
    {
        "caption": "Aspect side: a bidirectional RNN over the aspect embeddings produces gold hidden states h_1, h_2 ... h_M, and a Pooling step condenses the sequence into a single gold vector sent up to the attention layer.",
        "focus": [[0.230, 0.545, 0.545, 0.775]],
    },
    {
        "caption": "Context side: a grey Location Encoding banner feeds a bidirectional RNN of green hidden states h_1, h_2 ... h_N; its Pooling step yields one green vector for the attention layer.",
        "focus": [[0.635, 0.545, 0.950, 0.775]],
    },
    {
        "caption": "Alignment Matrix: an M-by-N grid of red-dot cells is computed from the aspect and context states; the fine-grained arrows below it are the F-Aspect2Context and F-Context2Aspect attention signals.",
        "focus": [[0.397, 0.300, 0.800, 0.545]],
    },
    {
        "caption": "Output Layer: eight colored circles, drawn from the four attention paths (blue to yellow), form the final representation; the arrow labeled Softmax points up to Aspect Sentiment.",
        "focus": [[0.430, 0.020, 0.760, 0.210]],
    },
]

d["figure_anim"] = {"figure": fig["file"], "source": fig["caption"], "steps": steps}
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")
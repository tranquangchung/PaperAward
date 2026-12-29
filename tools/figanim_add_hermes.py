import json

P = "data/papers/nlp/hermes-kvcache-acl2026.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/hermes-kvcache-acl2026/fig3_architecture.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "HERMES treats the KV cache as a hierarchical memory, letting a video-language model answer streaming questions in real time without any extra training or retrieval."},
        {"caption": "On the left, the incoming video stream is split into chunks; a vision encoder and projector turn each chunk into vision tokens that are prefilled into the model.",
         "focus": [[0.0, 0.0, 0.30, 1.0]]},
        {"caption": "Shallow level: sensory memory keeps only the most recent video tokens with a recency bias — distant tokens are evicted from the cache entirely.",
         "focus": [[0.30, 0.60, 0.70, 0.95]]},
        {"caption": "Middle level: working memory blends attention with recency, protecting the recent tokens, while deep long-term memory uses attention plus aggregation to compress older tokens into a few summary tokens.",
         "focus": [[0.30, 0.08, 0.70, 0.58]]},
        {"caption": "Cross-layer smoothing runs down the right edge of the memory stack, letting information flow between the three memory levels so the cache stays coherent as video arrives.",
         "focus": [[0.58, 0.05, 0.72, 1.0]]},
        {"caption": "On the right, the user's streaming question is tokenized and answered by multimodal prefill plus decoding with no extra retrieval — enabling real-time responses on a single GPU.",
         "focus": [[0.70, 0.0, 1.0, 1.0]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")
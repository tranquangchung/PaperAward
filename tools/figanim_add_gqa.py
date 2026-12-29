import json
P = "data/papers/nlp/gqa-emnlp2023.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/gqa-emnlp2023/fig2.png", "source": "Figure 2 of the paper", "steps": [
    {"caption": "Three ways to wire attention heads in a transformer decoder. In each panel the blue boxes are queries, the pink boxes are keys, and the orange boxes are values; dashed lines show which queries read which keys. From left to right the paper trades query-side capacity against key-value-side memory, which is exactly the trade grouped-query attention exploits."},
    {"caption": "Multi-head attention, the standard setup. Every query head has its own key and value head, so all three rows hold the same number of boxes. The cost of that one-to-one wiring is a key-value cache that grows with every head, which dominates decoder memory at inference time.", "focus": [[0.04, 0.05, 0.38, 1.0]]},
    {"caption": "Grouped-query attention. The queries keep their full complement, but the keys and values are shared within groups: here each group of query heads reads from one shared key-value head. Quality stays close to multi-head while the key-value cache shrinks by the group size.", "focus": [[0.4, 0.05, 0.73, 1.0]]},
    {"caption": "Multi-query attention, the extreme end. Every query head shares a single key and a single value head. This shrinks the cache the most and decodes fastest, at some cost in quality, which is why the paper's uptrained midpoint, grouped-query attention, is the recommended default.", "focus": [[0.7, 0.05, 1.0, 1.0]]},
    {"caption": "The paper's method converts a trained multi-head checkpoint into either variant by merging key-value heads, then cheaply uptrains the model at a small fraction of the original budget. The result sits between the two extremes: near multi-head quality with near multi-query speed."}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")